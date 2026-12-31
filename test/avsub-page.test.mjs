// 0.1.7: which film page of AnimeVietsub belongs to a film of the JSON directories
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const chap = read('sources/avsubanimevietsub/src/chap.js'), lib = read('lib/lib_public.js');
const at = chap.indexOf('function filmPage('), code = chap.slice(at, chap.indexOf('\n}\n', at) + 2);
const run = (names, titles, ask) => {
  const asked = [];
  const f = new Function('siteDoc', 'siteItems', 'isSite', 'pathOf', lib + '\n' + code + '\nreturn function (n, a) { return filmPage(PUB.keys(n), a); };')(p => asked.push(p), () => titles.map((t, i) => ({ name: t, link: '/phim/x-a' + (i + 1) + '/' })), () => true, u => u);
  return [f(names, ask || names[0]), asked[0]];
};
test('the exact title wins over a longer one', () => {
  assert.equal(run(['Kyouran Reijou'], ['Kyouran Reijou: Side Story', 'Kyouran Reijou'])[0], '/phim/x-a2');
});
test('a title with a subtitle is taken when it is the only one', () => {
  assert.equal(run(['Kyouran Reijou Nia Liston'], ['Kyouran Reijou Nia Liston: Byoujaku Reijou ni Tensei shita'])[0], '/phim/x-a1');
  assert.equal(run(['Kyouran Reijou Nia Liston'], ['Kyouran Reijou Nia Liston: A', 'Kyouran Reijou Nia Liston: B'])[0], '');
});
test('another season or another film is refused', () => {
  assert.equal(run(['Shinja Zero'], ['Shinja Zero 2nd Season'])[0], '');
  assert.equal(run(['Shinja Zero'], ['Dark Summoner'])[0], '');
});
