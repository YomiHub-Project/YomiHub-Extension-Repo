// Anime47: đã đăng nhập thì lấy luồng của trang; chỉ gửi mã thông báo tới animevui.com; chưa đăng nhập thì sang kho công khai
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = n => fs.readFileSync(new URL('../sources/anime47/src/' + n, import.meta.url), 'utf8').replace(/^load\(.*$/gm, '');
function run(file, url, loggedIn) {
  const seen = [];
  const json = (status, o) => ({ status, text: () => JSON.stringify(o) });
  const env = {
    Response: { success: d => ({ code: 0, data: d }), error: m => ({ code: 1, data: m }) },
    PUB: { track: () => null, down: false, servers: () => [{ title: 'KKPhim', data: 'https://x.test/a.m3u8' }], reply: o => ({ code: 0, data: o }) },
    fetch(u, o) {
      if (o.webEval) return { text: () => (loggedIn ? JSON.stringify({ t: 'TOK', e: Date.now() + 9e5 }) : 'NOLOGIN') };
      const auth = o.headers.Authorization || '';
      seen.push([u, auth]);
      if (!auth) return json(401, { message: 'PRIVATE_MODE' });
      if (/\/episodes$/.test(u)) return json(200, { data: { teams: [{ groups: [{ episodes: [{ id: 902, number: 2 }, { id: 901, number: 1 }] }] }] } });
      return json(200, { data: { streams: [
        { url: 'https://drive.test/embed', player_type: 'iframe', server_name: 'GD' },
        { url: 'https://pl.test/file/0123456789abcdef0123', player_type: 'jwplayer', server_name: 'NF', subtitles: [{ file: 'https://animevui.com/subtitles/a.vtt', label: 'vi' }] }] } });
    },
  };
  vm.createContext(env);
  return { r: vm.runInContext(src('config.js') + src(file) + `\nexecute(${JSON.stringify(url)})`, env), seen, env };
}
const U = 'https://anime47.best/phim/a-b/m10.html#ep=2';

test('đã đăng nhập: lấy luồng trực tiếp, bỏ trình phát nhúng', () => {
  const { r, seen } = run('chap.js', U, true);
  assert.equal(r.data.length, 2);
  assert.match(r.data[0].title, /NF/);
  assert.ok(seen.some(([u, a]) => u.endsWith('/anime/watch/episode/902') && a === 'Bearer TOK'));
  assert.ok(seen.every(([u, a]) => !a || u.startsWith('https://animevui.com/')));
  const t = run('track.js', r.data[0].data, true).r.data;
  assert.equal(t.http2, true);
  assert.match(t.data, /\/file\//);
  assert.equal(t.subtitles.length, 1);
});
test('chưa đăng nhập: phát từ kho công khai, không gửi mã thông báo', () => {
  const { r, seen } = run('chap.js', U, false);
  assert.equal(r.data[0].title, 'KKPhim');
  assert.ok(seen.every(([, a]) => !a));
});
test('mục lục khi đăng nhập xếp từ tập 1, đường dẫn theo số tập', () => {
  assert.deepEqual([...run('toc.js', 'https://anime47.best/phim/a-b/m10.html', true).r.data].map(x => x.url.split('#')[1]), ['ep=1', 'ep=2']);
});
