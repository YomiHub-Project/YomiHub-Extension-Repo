// 0.1.8: the site's web player as a server of Mangayomi (hosts/mangayomi.tail.js __webStream)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
const tail = fs.readFileSync(new URL('../hosts/mangayomi.tail.js', import.meta.url), 'utf8');
const M = 'https://cdn.example/a/index.m3u8', film = '#EXTM3U\n' + '#EXTINF:10,\nx.ts\n'.repeat(9) + '#EXT-X-ENDLIST', direct = { url: 'https://d.example/f.mp4', quality: 'A', headers: {}, subtitles: [] };
const site = u => ({ url: 'yhweb:' + u, quality: 'Site (web)', headers: { Referer: 'https://site.example/', 'User-Agent': 'UA' }, subtitles: [] });
function run(list, { pages = {}, texts = { [M]: film }, mode = '', short = false } = {}) {
  const opened = [];
  class Client { async get(url, headers) { return texts[url] ? { statusCode: 200, body: texts[url], headers: {}, request: { url } } : { statusCode: 404, body: '' }; } }
  const ev = async (url, h, scripts, secs) => { opened.push([url, h.Referer, secs]); return pages[url] ? JSON.stringify({ media: [], frames: [], ua: 'WV', at: url, ...pages[url] }) : ''; };
  const E = new Function('MProvider', 'Client', 'createHlsProxyUrl', 'evaluateJavascriptViaWebview', '__VB', 'console', tail + '\nreturn DefaultExtension;')(class { }, Client, () => { }, ev, { META: { itemType: 1, webPlayer: 'page', short } }, { log() { } });
  const x = Object.create(E.prototype); x.client = new Client(); x.prefs = { get: k => (k === 'WEB_SERVER' ? mode : '') }; let got;
  x.__own = u => u; x.__eng = () => ({ videos: async u => { got = u; return mode === 'off' ? list.filter(v => !/^yhweb:/.test(v.url)) : list; } });
  return { opened, asked: () => got, get: () => x.getVideoList('https://site.example/1') };
}
const P = 'https://site.example/tap-1', F = 'https://player.example/e/9';
test('the film of the player inside the page follows the other servers, with the headers of its frame', async () => {
  const a = run([direct, site(P + '#yhhide=x')], { pages: { [P]: { frames: [F, 'https://ads.example/ads/1'] }, [F]: { media: ['https://x.example/ads/clip.mp4', M] } } }), l = await a.get();
  assert.deepEqual(l.map(v => [v.url, v.quality]), [['https://d.example/f.mp4', 'A'], [M, 'Site (web)']]);
  assert.deepEqual(l[1].headers, { Referer: 'https://player.example/', Origin: 'https://player.example', 'User-Agent': 'WV' });
  assert.deepEqual(a.opened.map(x => x.slice(0, 2)), [[P, 'https://site.example/'], [F, 'https://site.example/']]); assert.ok(a.opened[0][2] <= 12); assert.match(a.asked(), /#web$/);
});
test('a page without a film adds nothing; alone it is an error that says what to do', async () => {
  for (const t of ['#EXTM3U\n#EXTINF:20,\na.ts\n#EXT-X-ENDLIST', film.replace('#EXTINF', '#EXT-X-KEY:METHOD=SAMPLE-AES,URI="k"\n#EXTINF'), '<html>'])
    assert.equal((await run([direct, site(P)], { pages: { [P]: { media: [M] } }, texts: { [M]: t } }).get()).length, 1);
  await assert.rejects(run([site(P)], {}).get(), /WebView/);
  assert.equal((await run([site(P)], { pages: { [P]: { media: [M] } } }).get())[0].url, M);
});
test('a public player that names its playlist is not opened; clips, "auto" and "off" do not wait', async () => {
  const a = run([direct, site('https://player.phimapi.com/player/?url=' + M)]); assert.equal((await a.get())[1].url, M); assert.equal(a.opened.length, 0);
  for (const o of [{ short: true }, { mode: 'auto' }, { mode: 'off' }]) { const b = run([direct, site(P)], o); assert.equal((await b.get()).length, 1); assert.equal(b.opened.length, 0); }
  const c = run([direct, { ...site('https://site.example/tim-kiem/x/'), quality: 'AnimeVietsub – tìm phim (web)' }]); assert.equal((await c.get()).length, 1); assert.equal(c.opened.length, 0);
});
