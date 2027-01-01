// 0.1.7.1: the web server must open the chosen episode, or not be offered at all
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n').replace(/^load\(.*$/gm, '');
const reply = { success: d => ({ code: 0, data: d }), error: m => ({ code: 1, data: m }) };
function avsub(map, got) {
  const PUB = { span: () => ({}), year: () => 2026, ep: x => String(+x), servers: () => got, reply: l => reply.success(l) };
  const G = {};
  return new Function('PUB', 'G', 'Response', 'BASE_URL', 'ncSlug', 'ncFilm', 'sitePages', 'searchPage', read('sources/avsubanimevietsub/src/chap.js') + ';return execute')(
    PUB, G, reply, 'https://site.example', u => /phim\/([^?]+)/.exec(u)[1], () => ({ name: 'A', origin_name: 'B', eps: [], year: 2026 }),
    () => ({ film: '/phim/x-a1', map, names: ['A'] }), () => 'https://site.example/tim-kiem/a/');
}
test('AVSub: an episode the site has opens its own page', () => {
  const r = avsub({ 1: '/tap-01-5.html', 7: '/tap-07-9.html' }, [])('https://nc.example/phim/x?tap=7#web');
  assert.deepEqual(r.data.map(x => x.data), ['yhweb:https://site.example/phim/x-a1/tap-07-9.html']);
});
test('AVSub: an episode the site does not have yet is explained, no search page', () => {
  const run = avsub({ 1: '/tap-01-5.html', 7: '/tap-07-9.html' }, []);
  const r = run('https://nc.example/phim/x?tap=12#web');
  assert.equal(r.code, 1); assert.match(r.data, /mới có đến tập 7/);
});
test('AVSub: streams from elsewhere still play when the site is behind', () => {
  const r = avsub({ 7: '/tap-07-9.html' }, [{ title: 'K', data: 'k' }])('https://nc.example/phim/x?tap=12#web');
  assert.deepEqual(r.data, [{ title: 'K', data: 'k' }]);
});
function nguonc(eps) {
  const PUB = { span: () => ({}), year: () => 2026, servers: () => [], reply: l => (l.length ? reply.success(l) : reply.error('none')) };
  const json = { movie: { name: 'A', episodes: [{ items: eps.map(name => ({ name })) }, { items: eps.map(name => ({ name })) }] } };
  return new Function('PUB', 'Response', 'BASE_URL', 'fetch', read('sources/nguonc/src/chap.js') + ';return execute')(PUB, reply, 'https://nc.example', () => ({ ok: true, json: () => json }));
}
test('NguonC: its page always starts at the first episode, so only single films get it', () => {
  assert.deepEqual(nguonc(['FULL'])('https://phim.nguonc.com/phim/x?tap=FULL#web').data.map(x => x.data), ['yhweb:https://phim.nguonc.com/phim/x']);
  assert.equal(nguonc(['FULL'])('https://phim.nguonc.com/phim/x?tap=FULL').code, 1);
  assert.equal(nguonc(['1', '2'])('https://phim.nguonc.com/phim/x?tap=2#web').code, 1);
});
