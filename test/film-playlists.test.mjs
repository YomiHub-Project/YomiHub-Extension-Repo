// 0.1.8: playlists rewritten inside the extension (Mangayomi, YomiHub): adverts cut, Film4K's pictures turned into byte ranges
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const tail = fs.readFileSync(new URL('../hosts/mangayomi.tail.js', import.meta.url), 'utf8');
const plainOf = u => Buffer.from(u.replace(/^.*?base64,/, '').replace(/\.m3u8$/, ''), 'base64').toString();
function app(yomi, files, list) {
  const asked = [];
  class Client { async get(url, headers) { asked.push([url, (headers || {}).Range]); const f = files(url, headers || {}); if (!f) return { statusCode: 404, body: '', headers: {} }; return { statusCode: 200, headers: {}, request: { url }, ...f }; } }
  const E = new Function('MProvider', 'Client', 'createHlsProxyUrl', 'evaluateJavascriptViaWebview', '__VB', 'console', tail + '\nreturn DefaultExtension;')(class {}, Client, yomi ? undefined : () => { }, () => { }, { META: { itemType: 1, webPlayer: true } }, { log() { } });
  const x = Object.create(E.prototype); x.client = new Client(); x.__own = u => u; x.__eng = () => ({ videos: async () => list });
  return { asked, get: () => x.getVideoList('https://site.example/1') };
}
const KK = 'https://s4.example/2026/film/hls/index.m3u8';
const film = '#EXTM3U\n#EXT-X-TARGETDURATION:10\n' + Array.from({ length: 40 }, (_, n) => `#EXTINF:10.0,\nf${n}.ts\n` +
  (n === 10 ? '#EXT-X-DISCONTINUITY\n#EXTINF:4.64,\nconvertv9/a1.ts\n#EXT-X-DISCONTINUITY\n#EXT-X-DISCONTINUITY\n#EXTINF:2.8,\nconvertv9/a2.ts\n#EXT-X-DISCONTINUITY\n'
    : n === 20 ? '#EXT-X-DISCONTINUITY\n#EXT-X-KEY:METHOD=NONE\n#EXTINF:5.833,\n/v9/d3b5/segment_0001.ts\n#EXT-X-DISCONTINUITY\n' : '')).join('') + '#EXT-X-ENDLIST\n';
const v = { url: KK, quality: 'KKPhim Vietsub', headers: { Referer: 'https://r.example/' }, mimeType: '', subtitles: [], audios: [] };

test('Mangayomi: the advert is cut, the film re-encoded in a folder of its own stays', async () => {
  const [r] = await app(false, u => (u === KK ? { body: film } : null), [v]).get();
  assert.match(r.url, /^lavf:\/\/data:application\/vnd\.apple\.mpegurl;base64,[A-Za-z0-9+/]+==\.m3u8$/);
  const t = plainOf(r.url), seg = t.split('\n').filter(l => /^http/.test(l));
  assert.equal(seg.length, 42);
  assert.ok(seg.includes('https://s4.example/2026/film/hls/convertv9/a1.ts') && !/segment_0001|METHOD=NONE/.test(t));
  assert.equal(r.originalUrl, KK); // download button
  assert.equal(r.quality, v.quality);
});
test('nothing to cut, a live list, an error: the address stays', async () => {
  for (const body of [film.replace(/#EXT-X-DISCONTINUITY\n#EXT-X-KEY[\s\S]*?#EXT-X-DISCONTINUITY\n/, ''), film.replace('#EXT-X-ENDLIST\n', ''), '<html>'])
    assert.equal((await app(false, () => ({ body }), [v]).get())[0].url, KK);
});
test('YomiHub: the finished list first, the plain address as a spare', async () => {
  const cut = film.replace(/#EXT-X-DISCONTINUITY\n#EXT-X-KEY[\s\S]*?#EXT-X-DISCONTINUITY\n/, '');
  for (const body of [film, cut]) { // also without an advert: the app would drop the re-encoded part
    const r = await app(true, () => ({ body }), [v]).get();
    assert.deepEqual(r.map(x => x.quality), ['KKPhim Vietsub', 'KKPhim Vietsub (dự phòng)']);
    assert.match(r[0].url, /^data:application\/vnd/);
    assert.equal(plainOf(r[0].url).split('\n').filter(l => /^http/.test(l)).length, 42);
    assert.equal(r[1].url, KK);
  }
  const plain = await app(true, () => ({ body: '#EXTM3U\n#EXTINF:5,\na.ts\n#EXT-X-ENDLIST' }), [v]).get();
  assert.deepEqual(plain.map(x => x.url), [KK]);
});

const B = 'https://f.example', master = `#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="ben",URI="${B}/a1.m3u8",DEFAULT=NO\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="Tiếng Việt",URI="${B}/a2.m3u8",DEFAULT=YES\n#EXT-X-STREAM-INF:BANDWIDTH=5,AUDIO="aud"\n${B}/v.m3u8\n`;
const own = { url: 'data:application/vnd.apple.mpegurl;base64,' + Buffer.from(master).toString('base64'), inPng: true, quality: 'Film4K', headers: { Referer: B + '/' }, subtitles: [], audios: [] };
const web = { url: 'yhweb:' + B + '/watch/x', quality: 'web', headers: {}, subtitles: [], audios: [] };
const pics = (bad = '') => (u, h) => {
  const k = /\/(a2|v)\.m3u8$/.exec(u);
  if (k) return { body: `#EXTM3U\n#EXT-X-MAP:URI="${B}/p/${k[1]}-i"\n#EXTINF:20,\n/p/${k[1]}-1\n#EXTINF:20,\n/p/${k[1]}-2\n#EXT-X-ENDLIST\n# f4k sig\n` };
  const p = /\/p\/\w+-(\w)$/.exec(u);
  return p && h.Range === 'bytes=193-196' ? { statusCode: 206, body: p[1] === bad ? 'IDAT' : 'raWa', headers: { 'Content-Range': 'bytes 193-196/' + (213 + (p[1] === 'i' ? 1000 : +p[1] * 5000)) } } : null;
};
test('Film4K: byte ranges of the film inside the pictures, sound as its own track', async () => {
  for (const yomi of [true, false]) {
    const r = await app(yomi, pics(), yomi ? [own, web] : [own]).get(), t = plainOf(r[0].url);
    assert.equal(r[0].url.startsWith('lavf://'), !yomi);
    assert.match(t, /#EXT-X-MAP:URI="https:\/\/f\.example\/p\/v-i",BYTERANGE="1000@197"/);
    assert.match(t, /#EXTINF:20,\n#EXT-X-BYTERANGE:5000@197\nhttps:\/\/f\.example\/p\/v-1\n#EXTINF:20,\n#EXT-X-BYTERANGE:10000@197\n/);
    assert.ok(r[0].audios[0].file.startsWith('lavf://data:') && /p\/a2-1/.test(plainOf(r[0].audios[0].file)));
    assert.equal(r[0].audios[0].label, 'Tiếng Việt');
    assert.equal(r.length, yomi ? 2 : 1);
  }
});
test('Film4K since 02/01/2027: the film stands behind a whole picture, only the heads are measured', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'), list = pics();
  const file = (u, h) => {
    const m = /^bytes=(\d+)-(\d+)$/.exec(h.Range || ''); if (!m) return list(u, h);
    return { statusCode: 206, body: Buffer.concat([png, Buffer.alloc(300)]).subarray(+m[1], +m[2] + 1).toString('latin1'), headers: { 'content-range': `bytes ${m[1]}-${m[2]}/1070` } };
  };
  for (const yomi of [true, false]) {
    const a = app(yomi, file, [own]), t = plainOf((await a.get())[0].url);
    assert.match(t, /#EXT-X-MAP:URI="https:\/\/f\.example\/p\/v-i",BYTERANGE="1000@70"/);
    assert.match(t, /#EXTINF:20,\n#EXT-X-BYTERANGE:1000000000@70\nhttps:\/\/f\.example\/p\/v-1\n/);
    assert.ok(a.asked.length < 20);
  }
});
test('Film4K: another direct stream makes measuring needless; an unknown picture drops the server', async () => {
  const a = app(true, pics(), [v, own, web]);
  assert.deepEqual((await a.get()).map(x => x.quality), [v.quality, 'web']);
  assert.ok(!a.asked.some(x => x[1]));
  assert.deepEqual((await app(true, pics('2'), [own, web]).get()).map(x => x.quality), ['web']);
});

test('VSMOV: the film starts behind a small picture', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'), U = 'https://v8.example/stream/x/';
  const files = last => (u, h) => {
    if (u === U + 'master.m3u8') return { body: '#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\n720/i.m3u8\n' };
    if (u === U + '720/i.m3u8') return { body: '#EXTM3U\n#EXTINF:5,\n0.png\n#EXTINF:5,\n1.png\n#EXT-X-ENDLIST' };
    const m = /^bytes=(\d+)-(\d+)$/.exec(h.Range || ''); if (!m) return null;
    return { statusCode: 206, body: (/1\.png$/.test(u) ? last : png).subarray(+m[1], +m[2] + 1).toString('latin1') };
  };
  const s = { ...v, url: U + 'master.m3u8', quality: 'VSMOV' };
  for (const yomi of [true, false]) assert.equal(plainOf((await app(yomi, files(png), [s]).get())[0].url).trim(),
    `#EXTM3U\n#EXTINF:5,\n#EXT-X-BYTERANGE:1000000000@70\n${U}720/0.png\n#EXTINF:5,\n#EXT-X-BYTERANGE:1000000000@70\n${U}720/1.png\n#EXT-X-ENDLIST`);
  assert.equal((await app(false, files(Buffer.alloc(90)), [s]).get())[0].url, s.url, 'another picture on the last segment: left alone');
});

test('Samsung TV: plain addresses for its own bridge, no request of ours', async () => {
  globalThis.importScripts = () => { };
  try {
    const a = app(true, () => { throw new Error('no request expected'); }, [{ ...v, url: KK, quality: 'KKPhim' }, web]), got = await a.get();
    assert.deepEqual(got.map(x => x.url), [KK, web.url]); assert.equal(a.asked.length, 0);
  } finally { delete globalThis.importScripts; }
});
