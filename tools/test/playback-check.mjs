// 0.1.8 (owner, 02/01/2027): YomiHub's playback tests run on the servers every film source returns, as each app gets them.
//   node --import ./tools/test/dnspre.mjs tools/test/playback-check.mjs [--only a,b] [--app yomi,mangayomi,tv,aniyomi,nekoyomi] [--conc 6] [--find "tên phim" --ep 7] [--out f]
// aniyomi = what the APK's engine hands to Http2Bridge (the bridge itself cuts adverts); nekoyomi = comics and novels, as Nekoyomi has no films.
// 18+ sources are left out for the TV (owner's rule).
// Needs a build (repo/) and a network in Vietnam. Writes <out>.json and <out>.md (addresses masked). See tests/PLAYBACK_TEST_PLAN.md for the part done by hand.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { loadMangayomi } from './host-sim.mjs'; import { h2fetch } from './streamprobe.mjs';
import { checkStream, checkServers, checkCut, checkPages, checkText, mask } from './playback.mjs';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const only = opt('--only') && new Set(opt('--only').split(',')), apps = opt('--app', 'yomi,mangayomi,tv,aniyomi,nekoyomi').split(','), out = opt('--out', '_work/playback');
const status = JSON.parse(fs.readFileSync('data/status.json', 'utf8')), hand = JSON.parse(fs.readFileSync('sources-yomihub/meta.json', 'utf8')).sources.filter(s => s.itemType === 1 && !s.useRepo && !/Ngừng hoạt động/.test(s.name));
const list = [...JSON.parse(fs.readFileSync('data/sources.json', 'utf8')).filter(s => !(status.dead || {})[s.id]).map(s => ({ id: s.id, type: s.type, short: s.short, apps: apps.filter(a => (a === 'nekoyomi') === (s.type !== 'movie') && !(a === 'tv' && s.nsfw)) })),
  ...hand.map(s => ({ id: s.asset.replace('.js', '') + '@yomihub', short: s.shorts, apps: apps.filter(a => a === 'yomi' || (a === 'tv' && !s.nsfw)), file: 'repo/yomihub/' + s.asset, source: { ...s, apiUrl: '' } }))]
  .filter(s => (!only || only.has(s.id)) && s.apps.length && fs.existsSync(s.file || 'repo/mangayomi/' + s.id + '.js'));
globalThis.__kmnH2 = h2fetch; const { makeEngineFor } = await import(pathToFileURL(path.resolve('.build/_runtime.mjs')).href);
const T = (p, s, w) => { let t; return Promise.race([p, new Promise((_, j) => { t = setTimeout(() => j(new Error('timeout ' + w)), s * 1000); })]).finally(() => clearTimeout(t)); };
// at most `to` bytes are read: a server that ignores the range must not send the whole film
async function get(url, headers, from, to) {
  const h = { ...headers, ...(from != null && Number.isFinite(to) ? { Range: `bytes=${from}-${to}` } : {}) }, ac = new AbortController(), t = setTimeout(() => ac.abort(new Error('timeout')), 20000);
  try {
    let r = await fetch(url, { headers: h, signal: ac.signal }); if (r.status === 403) { try { const x = await h2fetch(url, { headers: h, max: 1 << 18 }); if (x.status < 400) r = x; } catch { } }
    const max = Number.isFinite(to) ? to - from + 1 : 16 << 20, got = []; let n = 0;
    if (r.body) for await (const c of r.body) { got.push(c); n += c.length; if (n >= max) break; }
    return { status: r.status, body: Buffer.concat(got).subarray(0, max), type: r.headers.get('content-type') || '', size: +(String(r.headers.get('content-range') || '').split('/')[1] || r.headers.get('content-length') || 0), url: r.url || url };
  } finally { clearTimeout(t); }
}
// the APKs run the engine itself; the same four calls as the Mangayomi build, so that one() need not care
async function load(s, app) {
  if (app !== 'aniyomi' && app !== 'nekoyomi') return loadMangayomi(s.id, { app, ...(s.file ? { file: s.file, source: s.source } : {}) });
  const m = await import(pathToFileURL(path.resolve('.build/test', s.id + '.mjs')).href), e = makeEngineFor(m.META, m.SCRIPTS, { log: () => { } }), items = async r => ({ list: ((await r).items || []).map(i => ({ name: i.name || i.title, link: i.link })) });
  return { getPopular: p => items(e.popular(p)), search: (q, p) => items(e.search(q, p)), getDetail: async u => ({ episodes: (await e.chapters(u)).reverse() }), getVideoList: u => e.videos(u),
    read: async u => (s.type === 'novel' ? checkText((await e.content(u)).html) : checkPages(await e.pages(u), get)) };
}
async function one(s, app) {
  const r = { id: s.id, app, episodes: [] };
  try {
    const m = await load(s, app), film = opt('--find'), p = await T(film ? m.search(film, 1, []) : m.getPopular(1), 90, 'danh sách');
    const f = p.list[0]; if (!f) throw new Error('danh sách rỗng'); r.film = f.name;
    const eps = ((await T(m.getDetail(f.link), 90, 'chi tiết')).episodes || []).slice().reverse(); if (!eps.length) throw new Error('không có tập');
    const no = opt('--ep'), pick = no ? eps.filter(e => new RegExp('(^|\\D)0*' + no + '(\\D|$)').test(e.name)).slice(0, 1) : [...new Set([0, eps.length >> 1])].map(i => eps[i]);
    for (const e of pick) {
      const t0 = Date.now(), x = { name: e.name }; r.episodes.push(x);
      try {
        if (app === 'nekoyomi') { Object.assign(x, await T(m.read(e.url), 120, 'chương')); x.wait = Math.round((Date.now() - t0) / 100) / 10; continue; }
        const v = await T(m.getVideoList(e.url), 120, 'máy chủ'); x.wait = Math.round((Date.now() - t0) / 100) / 10;
        x.servers = checkServers(v, { app, short: s.short }); x.streams = [];
        for (const d of v.filter(q => !/^yhweb:/.test(q.url)).slice(0, 6)) x.streams.push(await checkStream(d, get, { app, short: s.short }));
        const spare = x.streams.find(q => /\(dự phòng\)$/.test(q.name)), made = spare && x.streams.find(q => q.name + ' (dự phòng)' === spare.name); x.cut = checkCut(made, spare);
        for (const w of v.filter(q => /^yhweb:/.test(q.url)).slice(0, 1)) { const u = w.url.slice(6), g = await get(u, { 'User-Agent': 'Mozilla/5.0' }, 0, 65535).catch(er => ({ status: 0, body: '', why: er.message })); x.web = { url: mask(u), status: g.status, title: (/<title[^>]*>([^<]*)/i.exec(String(g.body)) || [])[1] }; }
        // AVSub falls back to its search page when it does not find the film; here it never finds one, as this host has no WebView
        if (x.web && /tìm kiếm|search/i.test(x.web.title || '')) x.check = 'trang web là trang tìm kiếm, cần kiểm trong ứng dụng';
        x.subtitles = []; for (const c of (v[0] && v[0].subtitles) || []) { const t = /^https?:/.test(c.file) ? String((await get(c.file, v[0].headers, 0, 4095).catch(() => ({ body: '' }))).body) : /;base64,/.test(c.file) ? Buffer.from(c.file.split(',')[1], 'base64').toString() : String(c.file); x.subtitles.push({ label: c.label, ok: /-->|\[Script Info\]|\[Events\]/i.test(t) || isPlaylist(t) }); }
        x.ok = x.servers.ok && x.streams.some(q => q.ok) && !(x.cut && !x.cut.ok) && x.subtitles.every(c => c.ok);
      } catch (er) { x.ok = false; x.why = String(er.message || er).slice(0, 200); }
    }
  } catch (er) { r.why = String(er.message || er).slice(0, 200); }
  r.ok = !!r.episodes.length && r.episodes.every(x => x.ok); const b = r.episodes.find(x => !x.ok) || {};
  r.note = r.ok ? '' : r.why || b.why || [...((b.servers || {}).why || []), ...(b.cut && !b.cut.ok ? [`cắt ${b.cut.lost} giây, quảng cáo ${b.cut.advert} giây`] : []), ...((b.streams || []).filter(q => !q.ok).slice(0, 2).map(q => q.name + ': ' + q.why)), ...((b.subtitles || []).some(c => !c.ok) ? ['phụ đề hỏng'] : [])].join('; ');
  console.log((r.ok ? 'ĐẠT   ' : 'TRƯỢT ') + app.padEnd(10) + s.id + (r.note ? ' — ' + r.note : '')); return r;
}
const isPlaylist = t => /^\s*#EXTM3U/.test(t), jobs = list.flatMap(s => s.apps.map(a => [s, a])), res = []; let k = 0;
await Promise.all(Array.from({ length: +opt('--conc', 6) }, async () => { while (k < jobs.length) res.push(await one(...jobs[k++])); }));
res.sort((a, b) => a.id.localeCompare(b.id) || a.app.localeCompare(b.app)); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out + '.json', JSON.stringify(res, null, 1));
const cell = t => String(t ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ');
fs.writeFileSync(out + '.md', '| Nguồn | Ứng dụng | Kết quả | Tập | Chờ (giây) | Luồng | WebView | Tiếng ghi trên máy chủ | Ghi chú |\n|---|---|---|---|---|---|---|---|---|\n' + res.flatMap(r => (r.episodes.length ? r.episodes : [{}]).map(x => '| ' + [r.id, r.app, x.ok ? 'ĐẠT' : 'KHÔNG ĐẠT', x.name, x.wait, x.streams && x.streams.filter(q => q.ok).length + '/' + x.streams.length, x.web && x.web.status + ' ' + (x.web.title || ''), x.streams && [...new Set(x.streams.map(q => q.voice).filter(Boolean))].join(', '), x.ok ? x.check || '' : r.note].map(cell).join(' | ') + ' |')).join('\n') + '\n');
for (const a of apps) console.log(a, 'ĐẠT', res.filter(r => r.app === a && r.ok).length + '/' + res.filter(r => r.app === a).length); process.exit(0);
