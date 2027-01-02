// The cases of YomiHub's own playback tests that an extension can fail (tools/test/playback.mjs)
import test from 'node:test'; import assert from 'node:assert/strict';
import { checkStream, checkServers, checkCut, checkPages, checkText, readList, foreign, partKind, voiceOf, mask } from '../tools/test/playback.mjs';
const ts = (() => { const b = Buffer.alloc(1880); for (let i = 0; i < b.length; i += 188) b[i] = 0x47; return b; })(), png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(60)]);
const list = (n, d = 10, extra = '') => '#EXTM3U\n' + Array.from({ length: n }, (_, i) => `#EXTINF:${d},\nf/${i}.ts\n${i === 10 ? extra : ''}`).join('') + '#EXT-X-ENDLIST';
const AD = '#EXT-X-DISCONTINUITY\n#EXTINF:34.7,\n/v7/abc/segment_0001.ts\n#EXT-X-DISCONTINUITY\n', OWN = '#EXT-X-DISCONTINUITY\n#EXTINF:24,\nf/convertv7/1.ts\n#EXT-X-DISCONTINUITY\n', U = 'https://a.b/x/i.m3u8';
const net = (text, part = ts, status = 206) => async (url, h, from) => (/m3u8/.test(url) ? { status: 200, body: Buffer.from(text), size: text.length, url } : { status: typeof status === 'function' ? status(url) : status, body: part, size: 1e6, url });
const go = (text, part, status, s = {}, o) => checkStream({ url: U, quality: 'A', headers: {}, ...s }, net(text, part, status), o);
test('a film plays from the start, the middle and near the end', async () => { const r = await go(list(40)); assert.equal(r.ok, true); assert.deepEqual(r.seek, ['ts', 'ts', 'ts', 'ts']); assert.equal(r.seconds, 400); });
test('what is no film is refused', async () => {
  assert.match((await go('<html>#EXTM3U')).why, /page/); assert.match((await go(list(3))).why, /quảng cáo/); assert.match((await go(list(40), Buffer.from('<!doctype html>'))).why, /page/);
  assert.match((await go(list(40), png)).why, /picture/); assert.match((await go(list(40), ts, 403)).why, /HTTP 403/); assert.match((await go(list(40), ts, u => (/\/36/.test(u) ? 404 : 206))).why, /37\/40/);
  assert.match((await go(list(40).replace('#EXTINF', '#EXT-X-KEY:METHOD=SAMPLE-AES,URI="x"\n#EXTINF'))).why, /DRM/);
});
test('a film behind a picture needs a byte range, or the bridge', async () => {
  const part = Buffer.concat([png, ts]); assert.match((await go(list(40), part)).why, /nấp sau ảnh/); assert.equal((await go(list(40), part, 206, { http2: true })).ok, true); assert.equal((await go(list(40), part, 206, {}, { app: 'tv' })).ok, true);
  assert.match((await go(list(40).replace(/\nf\//g, '\n#EXT-X-BYTERANGE:900@68\nf/'), ts, 200)).why, /BYTERANGE/);
});
test('adverts are cut, the film is not', async () => {
  assert.match((await go(list(40, 10, AD))).why, /34\.7 giây/); const spare = await go(list(40, 10, AD + OWN), ts, 206, { quality: 'A (dự phòng)' }); assert.equal(spare.ok, true); assert.equal(spare.advert, 34.7); assert.equal(spare.reEncoded, 24);
  assert.equal(checkCut(await go(list(40, 10, OWN)), spare).ok, true); assert.equal(checkCut(await go(list(40)), spare).ok, false, '24 seconds of the film are gone');
  assert.deepEqual(foreign(readList(list(40), U)), { advert: 0, film: 0 });
});
test('a whole file can be moved in, a banner is none', async () => {
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(40)]), f = (size, st) => async (u, h, from) => ({ status: from ? st : 206, body: mp4, size, url: u }), s = { url: 'https://a.b/f.mp4', quality: 'A' };
  assert.equal((await checkStream(s, f(9e7, 206))).ok, true); assert.match((await checkStream(s, f(9e7, 200))).why, /tua/); assert.match((await checkStream(s, f(178000, 206))).why, /nhỏ/);
});
test('each app gets the servers it can open', () => {
  const a = { url: U, quality: 'A' }, d = { url: 'data:application/vnd.apple.mpegurl;base64,AA==', quality: 'B' }, w = { url: 'yhweb:https://a.b/1', quality: 'W' }, why = (l, app) => checkServers(l, { app }).why.length;
  assert.equal(why([a, w], 'yomi'), 0); assert.equal(why([a], 'yomi'), 1); assert.equal(why([w], 'yomi'), 1); assert.equal(why([w, a], 'yomi'), 1); assert.equal(why([a], 'mangayomi'), 0); assert.equal(why([a, w], 'mangayomi'), 1); assert.equal(why([d, w], 'tv'), 1); assert.equal(why([d], 'mangayomi'), 1);
});
test('a film behind a picture is no picture', () => {
  const end = Buffer.concat([png.subarray(0, 8), Buffer.from('0000000049454e44ae426082', 'hex'), Buffer.from([0, 0, 0, 24]), Buffer.from('stypmsdh'), Buffer.alloc(16)]);
  assert.equal(partKind(end), 'hidden'); assert.equal(partKind(png), 'picture');
});
test('names and addresses', () => { assert.equal(voiceOf('KKPhim Lồng Tiếng #1'), 'Lồng tiếng'); assert.equal(voiceOf('VSMOV Vietsub'), 'Vietsub'); assert.equal(mask('https://a.b/c?ip=1.2.3.4&t=9'), 'https://a.b/c?ip=…&t=…'); assert.equal(partKind(ts), 'ts'); });
test('Aniyomi and Nekoyomi', async () => {
  assert.equal(checkServers([{ url: U, quality: 'A' }], { app: 'aniyomi' }).ok, true); assert.equal((await go(list(40, 10, AD), ts, 206, {}, { app: 'aniyomi' })).ok, true, 'Http2Bridge cuts it');
  const g = b => async () => ({ status: 200, body: b }); assert.equal((await checkPages(['https://a.b/1.png', { url: 'https://a.b/2.png', headers: {} }], g(png))).ok, true); assert.match((await checkPages(['https://a.b/1.png'], g(Buffer.from('<html>')))).why, /không phải ảnh/); assert.equal((await checkPages([], g(png))).ok, false);
  assert.equal(checkText('<p>' + 'a'.repeat(60) + '</p>').ok, true); assert.equal(checkText('<p>Đăng nhập</p>').ok, false);
});
