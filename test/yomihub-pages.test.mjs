// 0.1.7.1: nguồn viết tay của YomiHub phải đưa địa chỉ trang thật cho nút WebView và vẫn đọc lại được địa chỉ riêng
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../sources-yomihub/' + f, import.meta.url), 'utf8');
function load(asset, yomi, post, extra = {}) {
  const meta = JSON.parse(read('meta.json')).sources.find(s => s.asset === asset);
  class MProvider { get source() { return meta; } }
  class Client { async get(u) { return post('GET', u); } async post(u, h, b) { return post('POST', u, b); } }
  class SharedPreferences { get() { return ''; } getString() { return ''; } setString() { } }
  const env = { MProvider, Client, SharedPreferences, mangayomiSources: [meta], ...extra };
  if (yomi) env.evaluateJavascriptViaWebview = () => { }; else env.createHlsProxyUrl = () => { };
  const k = Object.keys(env);
  const X = new Function(...k, read('_common.js') + '\n' + read(asset) + '\nreturn { D: DefaultExtension, yhPage, yhOwn };')(...k.map(x => env[x]));
  const d = new X.D(); return { d, ...X };
}
const none = async () => ({ statusCode: 200, body: '{}' });
test('yhPage giữ địa chỉ riêng sau #yh= chỉ trong YomiHub', () => {
  const a = load('fikfap.js', true, none), b = load('fikfap.js', false, none);
  const u = a.yhPage('https://x.test/xem-phim/a', '12|34|Tập 1|a');
  assert.equal(u.split('#')[0], 'https://x.test/xem-phim/a');
  assert.equal(a.yhOwn(u), '12|34|Tập 1|a');
  assert.equal(a.yhOwn('12|34|1|a'), '12|34|1|a');           // phim lưu từ bản cũ
  assert.equal(b.yhPage('https://x.test/a', '7'), '7');       // ứng dụng khác giữ nguyên
});
test('VTV Go: trang kênh, làm mới được phim đã lưu', async () => {
  const { d, yhOwn } = load('vtvgo.js', true, none); d.catalogs = async () => [{ name: 'VTV', channels: [{ id: 1, name: 'VTV1' }] }];
  for (const u of ['channel:1', 'https://vtvgo.vn/channel/1']) {
    const r = await d.getDetail(u); assert.equal(r.name, 'VTV1'); assert.match(r.episodes[0].url, /\/channel\/1#yh=/); assert.equal(yhOwn(r.episodes[0].url), 'live:1');
  }
});
test('HiHiPhim: tập mở trang xem của phim', async () => {
  const { d, yhOwn } = load('hihiphim.js', true, none);
  d.movieOf = async () => ({ id: 5, name: 'Phim A' }); d.api = async () => [{ id: 9, name: '1', server: 'S' }];
  const r = await d.getDetail('https://hihiphim.com/phim/phim-a');
  assert.match(r.episodes[0].url, /^https:\/\/hihiphim\.com\/xem-phim\/phim-a\.9#yh=/); assert.equal(yhOwn(r.episodes[0].url), '5|9|1|phim-a');
});
test('YouTube: đọc lại loại và mã từ trang đã lưu', async () => {
  const { d, yhOwn } = load('youtube.js', true, none); const ask = []; d.player = async id => { ask.push(id); return { videoDetails: { title: 'V', videoId: id } }; };
  const r = await d.getDetail('https://www.youtube.com/watch?v=abcdefghijk');
  assert.deepEqual(ask, ['abcdefghijk']); assert.equal(yhOwn(r.episodes[0].url), 'abcdefghijk'); assert.match(r.episodes[0].url, /watch\?v=abcdefghijk#yh=/);
});
test('FapReel: lưu và làm mới không mất dữ liệu', async () => {
  const { d } = load('fapreel.js', true, none); const own = JSON.stringify({ id: 3, v: 'https://c.test/a.mp4', n: 'Reel 3', url: 'https://fapreel.com/#reel-3' });
  const r = await d.getDetail(own), again = await d.getDetail(r.link); assert.equal(again.name, 'Reel 3');
  assert.equal((await d.getVideoList(r.episodes[0].url))[0].url, 'https://c.test/a.mp4');
});
