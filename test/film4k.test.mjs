// 0.1.8: nguồn Film4K (dữ liệu JSON của trang, mẫu rút gọn từ trang thật 02/01/2027)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const Response = { success: (d, n) => ({ ok: true, d, n }), error: m => ({ ok: false, m }) };
const name = (vi, en) => ({ vi, en });
const card = { slug: 'x', title: name('Phim X', 'X'), poster: name('https://i.example/x.jpg', ''), year: 2026, mediaType: 'movie', maxRes: '1080p', viDub: true, viSubs: true };
const hls = s => [{ kind: 'other', url: '/api/hls/' + s + '/master.m3u8', label: 'Server 1' }];
const show = {
  movie: { ...card, slug: 'show', mediaType: 'tv', title: name('Phim Y (BẢN ĐẸP)', 'Y'), countryCode: 'JP', genres: { en: ['Animation'], vi: ['Phim Hoạt Hình'] }, overview: name('mô tả', 'text') },
  episodes: [{ season: 1, episode: 1, sources: hls('a') }, { season: 2, episode: 1, title: 'Mở đầu', sources: hls('b') }, { season: 2, episode: 2, sources: [] }], sources: [],
};
function run(script, replies, pub = []) {
  const calls = [], asked = [];
  const ctx = {
    load: () => {}, Response, UserAgent: { chrome: () => 'UA' }, localStorage: { getItem: () => null, setItem: () => {} }, sleep: () => {},
    fetch: u => { calls.push(u); const j = replies.find(r => u.includes(r[0])); return { ok: !!j, status: j ? 200 : 404, text: () => JSON.stringify(j && j[1]) }; },
  };
  for (const f of ['lib/lib_common.js', 'lib/lib_public.js', 'sources/film4k/src/config.js']) vm.runInNewContext(read(f), ctx);
  vm.runInNewContext('PUB.servers = function () { asked.push([].slice.call(arguments)); return pub; }', Object.assign(ctx, { asked, pub }));
  vm.runInNewContext(read('sources/film4k/src/' + script), ctx);
  return { run: ctx.execute, calls, asked };
}
const plain = x => JSON.parse(JSON.stringify(x));

test('list: names, links and the next page', () => {
  const s = run('browse.js', [['/api/home', { list: [card, {}], total: 30 }]]);
  const r = s.run('type=movie', '1');
  assert.equal(s.calls[0], 'https://fiml4k.fun/api/home?type=movie&page=1');
  assert.deepEqual(plain(r.d.map(x => [x.name, x.link])), [['Phim X', 'https://fiml4k.fun/movie/x']]);
  assert.match(r.d[0].description, /2026 • 1080p • Thuyết minh/);
  assert.equal(r.n, '2');
  assert.equal(s.run('type=movie', '2').n, '');
});
test('search: keyword and filters go to the site', () => {
  const s = run('search.js', [['/api/home', { list: [card], total: 1 }]]);
  s.run('biệt đội', '1', { sort: 'views', country: 'kr', year: '2024' });
  assert.equal(s.calls[0], 'https://fiml4k.fun/api/home?q=' + encodeURIComponent('biệt đội') + '&sort=views&country=han-quoc&year=2024&page=1');
});
test('episodes: seasons are named, an episode without a stream is left out', () => {
  const r = run('toc.js', [['/api/watch/show', show]]).run('https://fiml4k.fun/movie/show');
  assert.deepEqual(plain(r.d.map(x => [x.name, x.url])), [['Phần 1 - Tập 1', 'https://fiml4k.fun/watch/show?e=s01e01'], ['Phần 2 - Tập 1: Mở đầu', 'https://fiml4k.fun/watch/show?e=s02e01']]);
  const film = run('toc.js', [['/api/watch/x', { movie: card, episodes: [], sources: hls('f') }]]).run('https://fiml4k.fun/movie/x');
  assert.deepEqual(plain(film.d.map(x => x.url)), ['https://fiml4k.fun/watch/x']);
  assert.equal(run('toc.js', []).run.length, 1);
});
test('servers: the right season and episode, the public name without "(BẢN ĐẸP)"', () => {
  const s = run('chap.js', [['/api/watch/show', show]], [{ title: 'K', data: 'k' }]);
  const r = s.run('https://fiml4k.fun/watch/show?e=s02e01');
  assert.deepEqual(plain(r.d.map(x => x.data)), ['k', 'https://fiml4k.fun/api/hls/b/master.m3u8']);
  assert.deepEqual(plain(s.asked[0][0]), ['Phim Y Phần 2', 'Y Phần 2']);
  assert.equal(s.asked[0][1], 'Tập 1');
  assert.equal(s.asked[0][2].anime, true);
});
test('YomiHub gets the site\'s own page of that episode, not the stream it cannot read', () => {
  const r = run('chap.js', [['/api/watch/show', show]]).run('https://fiml4k.fun/watch/show?e=s02e01#web');
  assert.deepEqual(plain(r.d.map(x => x.data)), ['yhweb:https://fiml4k.fun/watch/show?e=s02e01#yhhide=.unit-guard']);
});
test('track: the stream goes through the bridge of the APKs', () => {
  const t = run('track.js', []).run('https://fiml4k.fun/api/hls/b/master.m3u8');
  assert.equal(t.d.http2, true);
  assert.equal(t.d.headers.Referer, 'https://fiml4k.fun/');
});
test('a film that is gone is explained', () => {
  assert.throws(() => run('toc.js', []).run('https://fiml4k.fun/movie/none'), /không còn phim này/);
});
