// 0.1.8: bài ảnh TikTok không vào danh sách video, TikTok báo đúng lý do, Valvrareteam báo rõ chương bị khoá
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const store = () => ({ getItem: () => null, setItem: () => {} });
const Response = { success: d => ({ ok: true, d }), error: m => ({ ok: false, m }) };

function tiktok(replies) {
  const calls = [];
  const ctx = {
    load: () => {}, BASE_URL: 'https://www.tiktok.com', Response, sleep: () => {},
    DTK_SERVER: '', DTK_KEY: '', REGION: 'VN', cacheStorage: store(), localStorage: store(),
    fetch: u => { calls.push(u); const j = replies.shift(); assert.ok(j, 'extra request'); return { status: j.st || 200, ok: !j.st, json: () => j, text: () => '' }; },
  };
  for (const f of ['lib/lib_shortvideo.js', 'sources/tiktok/src/svx.js', 'sources/tiktok/src/chap.js']) vm.runInNewContext(read(f), ctx);
  return { ctx, calls };
}
const film = { video_id: '12345678', title: 'a', play: 'https://v.example/a.mp4', author: {} };
const clip = 'https://www.tiktok.com/@a/video/12345678';

test('TikTok: feed skips photo posts', () => {
  const { ctx } = tiktok([{ code: 0, data: [film, { video_id: '87654321', images: ['x'], play: 'https://v.example/a.mp3', author: {} }] }]);
  const r = ctx.SV.ttList('feed', '1');
  assert.equal(r.d.length, 1);
  assert.match(r.d[0].link, /12345678/);
});
test('TikTok: one retry after the 1 request/second limit', () => {
  const { ctx, calls } = tiktok([{ code: -1, msg: 'Free Api Limit: 1 request/second.' }, { code: 0, data: film }]);
  assert.equal(ctx.execute(clip).d[0].data, film.play);
  assert.equal(calls.length, 2);
});
test('TikTok: HTTP 429 and 403 stop at once and say why', () => {
  for (const st of [429, 403]) {
    const { ctx, calls } = tiktok([{ st }]);
    const r = ctx.execute(clip);
    assert.equal(calls.length, 1);
    assert.match(r.m, new RegExp('HTTP ' + st));
  }
});

function valv(content, page) {
  const el = content === null ? null : { select: () => ({ remove() {} }), html: () => content };
  const ctx = {
    load: () => {}, Response,
    fetch: () => ({ ok: true, html: () => ({ select: q => q === 'body' ? { text: () => page } : { size: () => el ? 1 : 0, get: () => el } }) }),
  };
  for (const f of ['config', 'chap']) vm.runInNewContext(read(`sources/valvrareteam/src/${f}.js`), ctx);
  return ctx.execute('https://valvrareteam.net/truyen/__ID__67ea5aa24accb76ecd23c8eb/chuong/__CHAPID__680351eeae8f340fa7e53970');
}
test('Valvrareteam: locked chapters name the reason', () => {
  assert.match(valv(null, 'Đang kiểm tra quyền truy cập').m, /^ĐĂNG NHẬP/);
  assert.match(valv('<p> </p>', '').m, /^ĐĂNG NHẬP/);
  assert.match(valv(null, 'lỗi khác').m, /Không tải được/);
  assert.equal(valv('<p>Chữ</p>', '').d, '<p>Chữ</p>');
  assert.ok(valv('<p><img src="a.jpg"></p>', '').ok);
});
