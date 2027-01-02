// 0.1.8: the playback tests of YomiHub (overlay/test/yh_06x–yh_077, tests/0.7.7/TEST_PLAN_077.md) as rules for the servers an extension returns.
// Pure functions: playback-check.mjs feeds them the real network, test/playback.test.mjs feeds them samples.
export const mask = u => String(u || '').replace(/^data:[^,]*,.*/s, 'data:…').replace(/([?&#][\w-]+=)[^&#]+/g, '$1…').slice(0, 160);
export const isList = t => /^\uFEFF?\s*#EXTM3U/.test(t);
const join = (base, u) => { try { return new URL(u, /^https?:/.test(base) ? base : undefined).href; } catch { return ''; } };
export function textOf(url) { // data: address, also in mpv's "lavf://data:….m3u8" form
  const m = /^(?:lavf:\/\/)?data:[^,;]*(;base64)?,(.*?)(?:\.m3u8)?$/s.exec(url);
  return m ? (m[1] ? Buffer.from(m[2], 'base64').toString('utf8') : decodeURIComponent(m[2])) : null;
}
// playlist -> { variants, parts: [{ url, dur, at, from, to }], dur, live, drm }
export function readList(text, base = '') {
  const o = { variants: [], parts: [], dur: 0, live: !/#EXT-X-ENDLIST/.test(text), drm: /METHOD=SAMPLE-AES|KEYFORMAT="(?!identity")/i.test(text) };
  let len = 0, range = null, next = 0, master = false;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue;
    if (l.startsWith('#EXT-X-STREAM-INF')) master = true;
    else if (l.startsWith('#EXTINF:')) len = parseFloat(l.slice(8)) || 0;
    else if (l.startsWith('#EXT-X-BYTERANGE:')) { const [n, at] = l.slice(17).split('@').map(Number); range = [at ?? next, n]; next = range[0] + n; }
    else if (l[0] !== '#') {
      const url = join(base, l);
      if (master) { o.variants.push(url); master = false; continue; }
      o.parts.push({ url, dur: len, at: o.dur, ...(range ? { from: range[0], to: range[0] + range[1] - 1 } : {}) }); o.dur += len; range = null;
    }
  }
  return o;
}
const dir = u => String(u).replace(/[?#].*$/, '').replace(/[^/]*$/, ''), place = u => dir(u).replace(/\d+/g, '#');
// seconds of adverts spliced in (another folder than the film, or a named one) and of the film's own re-encoded part (a folder inside the film's)
export function foreign(list) {
  const sum = {}; for (const p of list.parts) sum[place(p.url)] = (sum[place(p.url)] || 0) + p.dur;
  const main = Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0] || '', o = { advert: 0, film: 0 };
  for (const p of list.parts) {
    const at = place(p.url);
    if (/adjump|\/ads?\/|quangcao/i.test(p.url)) o.advert += p.dur;
    else if (at !== main) { if (at.startsWith(main)) o.film += p.dur; else if (sum[at] < 120 && sum[at] < list.dur / 4) o.advert += p.dur; }
  }
  return o;
}
// what the first bytes of a part are. 'hidden' = film behind a picture (needs a byte range, or an app that cuts the picture off)
export function partKind(b) {
  const at = (i, s) => b.subarray(i, i + s.length).toString('latin1') === s, ts = i => b[i] === 0x47 && (i + 188 >= b.length || b[i + 188] === 0x47);
  if (/^\s*(<!doctype|<html|\{)/i.test(b.subarray(0, 40).toString('latin1'))) return 'page';
  if (['ftyp', 'styp', 'moof', 'moov', 'sidx', 'emsg'].some(x => at(4, x))) return 'mp4';
  if (at(0, 'ID3') || (b[0] === 0xff && (b[1] & 0xf6) === 0xf0)) return 'aac';
  if (b.length && ts(0)) return 'ts';
  if (at(0, '\x1aE\xdf\xa3')) return 'webm';
  if (at(0, '\x89PNG') || (b[0] === 0xff && b[1] === 0xd8) || at(0, 'GIF8')) {
    for (let i = 8; i + 376 < b.length; i++) if (b[i] === 0x47 && b[i + 188] === 0x47 && b[i + 376] === 0x47) return 'hidden';
    const end = b.indexOf('IEND') + 8; // behind the picture: MP4 (Film4K since 02/01/2027)
    return b.includes('raWa') || (end > 8 && ['ftyp', 'styp', 'moof', 'sidx'].some(x => at(end + 4, x))) ? 'hidden' : 'picture';
  }
  for (let i = 1; i < 65536 && i + 564 < b.length; i++) if ([0, 188, 376, 564].every(k => b[i + k] === 0x47)) return 'ts'; // the rest of a picture first: a TS reader finds the packets
  return 'unknown';
}
export const voiceOf = name => { const t = String(name).normalize('NFC').toLowerCase(); return /lồng tiếng/.test(t) ? 'Lồng tiếng' : /thuyết minh/.test(t) ? 'Thuyết minh' : /vietsub|phụ đề/.test(t) ? 'Vietsub' : ''; };

// get(url, headers, from, to) -> { status, body: Buffer, type, size, url }. Returns { ok, why, notes, ... }
export async function checkStream(s, get, { app = 'yomi', short = false } = {}) {
  const r = { name: s.quality, url: mask(s.url), voice: voiceOf(s.quality), ok: false, notes: [] }, h = s.headers || {}, bad = why => { r.why = why; return r; };
  const encrypted = t => /#EXT-X-KEY:(?!.*METHOD=NONE)/.test(t);
  try {
    let text = textOf(s.url), base = '', first = null;
    if (text === null) {
      first = await get(s.url, h, 0, 262143);
      if (first.status !== 200 && first.status !== 206) return bad('HTTP ' + first.status);
      base = first.url || s.url; text = first.body.toString('utf8');
      if (!isList(text)) { // yh_074: a web page or a picture is no film; yh_076: an advert clip is none either
        const k = partKind(first.body); r.kind = k;
        if (k === 'page' || k === 'picture' || k === 'unknown') return bad('không phải phim: ' + k);
        if (!short && first.size && first.size < 5e6) return bad('tệp quá nhỏ, giống đoạn quảng cáo: ' + first.size + ' byte');
        r.seek = []; // yh_074: a server that ignores ranges cannot seek
        for (const at of [0.3, 0.6, 0.9]) { const n = Math.floor((first.size || 0) * at), x = n ? await get(s.url, h, n, n + 1023) : { status: 0 }; r.seek.push(x.status === 206); }
        if (r.seek.includes(false)) return bad('không tua được'); r.ok = true; return r;
      }
      if (first.size > first.body.length) text = (await get(s.url, h)).body.toString('utf8');
    }
    let l = readList(text, base);
    if (l.variants.length) { const v = await get(l.variants[0], h); if (v.status !== 200) return bad('danh sách con HTTP ' + v.status); base = v.url || l.variants[0]; text = v.body.toString('utf8'); if (!isList(text)) return bad('danh sách con không phải HLS'); l = readList(text, base); }
    r.kind = 'hls'; r.seconds = Math.round(l.dur * 100) / 100; r.parts = l.parts.length; r.live = l.live;
    if (l.drm) return bad('có DRM');
    if (!l.parts.length) return bad('danh sách rỗng');
    if (l.parts.some(p => !/^https?:/.test(p.url))) return bad('đoạn phim thiếu tên miền');
    if (!l.live && !short && l.dur < 60) return bad('chỉ dài ' + r.seconds + ' giây, giống quảng cáo'); // yh_076: an advert alone is never taken
    const f = foreign(l); r.advert = Math.round(f.advert * 10) / 10; r.reEncoded = Math.round(f.film * 10) / 10;
    // start, middle and end, as in TEST_PLAN I6; every stretch of another folder once more (a cut must not leave a hole)
    const want = [...new Set([0, 0.3, 0.6, 0.9].map(x => Math.min(l.parts.length - 1, Math.floor(l.parts.length * x))))];
    r.seek = [];
    for (const i of want) {
      const p = l.parts[i], x = await get(p.url, h, p.from ?? 0, Math.min(p.to ?? Infinity, (p.from ?? 0) + 65535)), ok = x.status === 200 || x.status === 206;
      if (p.from && x.status === 200) return bad('máy chủ không nhận BYTERANGE');
      const k = ok ? (encrypted(text) ? 'encrypted' : partKind(x.body)) : 'HTTP ' + x.status; r.seek.push(k);
      if (!ok || k === 'page' || k === 'picture') return bad('đoạn ' + (i + 1) + '/' + l.parts.length + ': ' + k);
      if (k === 'hidden' && app === 'aniyomi') r.notes.push('APK tự bóc ảnh: nghe và xem trong ứng dụng');
      if (k === 'hidden') { if (app === 'mangayomi' || app === 'yomi') { if (!s.http2) return bad('đoạn phim nấp sau ảnh, trình phát không đọc được'); } r.notes.push('phim nấp sau ảnh'); }
      if (k === 'unknown') r.notes.push('đoạn ' + (i + 1) + ' không nhận ra loại');
    }
    if (r.advert && !/dự phòng/.test(s.quality) && (app === 'yomi' || app === 'mangayomi')) return bad('còn ' + r.advert + ' giây quảng cáo chèn');
    r.ok = true;
  } catch (e) { r.why = String((e.cause && e.cause.code) || e.message || e).slice(0, 160); r.network = /ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|timeout|aborted|UND_ERR|fetch failed/i.test(r.why); }
  return r;
}
// both kinds of servers, in the order the players count on (yh_076_web_engine, yh_077_watched_server)
export function checkServers(list, { app = 'yomi', short = false } = {}) {
  const web = list.filter(v => /^yhweb:/.test(v.url)), direct = list.filter(v => !/^yhweb:/.test(v.url)), why = [];
  if (!direct.length) why.push('không có luồng phát');
  if ((app === 'yomi' || app === 'tv') && !web.length && !(short && !direct.length)) why.push('không có WebView');
  if (app === 'mangayomi' && web.length) why.push('Mangayomi không mở được yhweb:');
  if (web.length && list.indexOf(web[0]) < direct.length) why.push('WebView không đứng cuối');
  if (app === 'tv' && direct.length && !direct.some(v => /^https?:/.test(v.url))) why.push('bản TV 0.7.7 bỏ qua địa chỉ data:');
  if (app === 'mangayomi' && direct.some(v => /^data:/.test(v.url))) why.push('Mangayomi cần lavf://data:');
  if (app === 'aniyomi' && direct.some(v => /^data:/.test(v.url) && !v.original && !v.http2)) why.push('Aniyomi nhận địa chỉ data:'); // http2 = played through Http2Bridge, which reads data:
  const names = direct.map(v => v.quality); if (new Set(names).size !== names.length) why.push('tên máy chủ trùng nhau');
  return { ok: !why.length, why, direct: direct.length, web: web.length };
}
// the spare server is the untouched list: what was cut must be the adverts and nothing else
export function checkCut(made, spare) {
  if (!made || !spare || !made.ok || !spare.ok || !made.seconds || !spare.seconds) return null;
  const lost = Math.round((spare.seconds - made.seconds) * 10) / 10, want = spare.advert || 0;
  return { lost, advert: want, ok: Math.abs(lost - want) <= 2 && made.reEncoded === spare.reEncoded };
}
// Nekoyomi has no films (manga and novels only), so the same questions are asked of a chapter: does the first, a middle and the last page really open?
export const isPicture = b => { const t = b.subarray(0, 16).toString('latin1'); return /^(\x89PNG|\xff\xd8|GIF8|RIFF....WEBP|BM)|^....ftyp(avif|avis|heic|mif1)|^\xff\x0a|^\0\0\0\x0cJXL/s.test(t); };
export async function checkPages(pages, get) {
  if (!pages.length) return { ok: false, why: 'chương không có ảnh' };
  for (const i of new Set([0, pages.length >> 1, pages.length - 1])) {
    const p = typeof pages[i] === 'string' ? { url: pages[i] } : pages[i]; if (/^data:image/.test(p.url)) continue;
    const r = await get(p.url, p.headers || {}, 0, 4095).catch(e => ({ status: 0, body: Buffer.alloc(0), why: e.message }));
    if ((r.status !== 200 && r.status !== 206) || !isPicture(r.body)) return { ok: false, why: `ảnh ${i + 1}/${pages.length}: ` + (r.status !== 200 && r.status !== 206 ? 'HTTP ' + r.status + (r.why ? ' ' + r.why : '') : 'không phải ảnh') };
  }
  return { ok: true, pages: pages.length };
}
export function checkText(html) { const n = String(html).replace(/<[^>]+>/g, '').trim().length; return n >= 50 || /<img\b/i.test(html) ? { ok: true, length: n } : { ok: false, why: 'chương chỉ có ' + n + ' ký tự' }; }
