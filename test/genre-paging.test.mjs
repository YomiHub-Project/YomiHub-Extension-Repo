// 0.1.4: page 2 of a genre link follows the address the page links to; before, "?page=2" was appended and many sites answered page 1 again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
function run(html, cfg = '') {
  const asked = [];
  const ctx = {
    load() {}, Response: { success: (data, data2) => ({ code: 0, data, data2 }) },
    fetch(url) { asked.push(url); return { ok: true, status: 200, text: () => html, html: () => parseHtml(html, url) }; },
  };
  vm.runInNewContext(['var BASE_URL = "https://a.test"; var G = { item: "li", title: "a", link: "a@href", pageSize: 1' + cfg + ' };', read('../lib/lib_common.js'), read('../lib/lib_generic.js')].join('\n'), ctx);
  const search = (k, p) => vm.runInNewContext('X.search(' + JSON.stringify(k) + ',' + JSON.stringify(p) + ')', ctx);
  return { search, asked };
}
const li = '<ul><li><a href="/t/1">Truyen</a></li></ul>';
for (const [genre, href, want] of [
  ['https://a.test/the-loai/x/', '/the-loai/x/page/2/', 'https://a.test/the-loai/x/page/2/'],
  ['https://a.test/sort/1.html', '/sort/1_2.html', 'https://a.test/sort/1_2.html'],
  ['https://a.test/the-loai/phim-le-1', '/the-loai/phim-le-2', 'https://a.test/the-loai/phim-le-2'],
  ['https://a.test/the-loai/x', '?p=2', 'https://a.test/the-loai/x?p=2'],
]) {
  const t = run(li + `<a href="/the-loai/khac/page/2/">2</a><a href="${href}">2</a>`), r = t.search(genre, '');
  assert.equal(t.asked[0], genre);
  assert.equal(r.data2, '2|' + want);
  t.search(genre, r.data2);
  assert.equal(t.asked[1], want);
}
{ // no link: the old "?page=N" stays, unless the source says its lists have one page
  assert.equal(run(li).search('https://a.test/the-loai/x', '').data2, '2');
  assert.ok(!run(li, ', urlSingle: true').search('https://a.test/the-loai/x', '').data2);
  const t = run(li); t.search('https://a.test/the-loai/x', '2'); assert.equal(t.asked[0], 'https://a.test/the-loai/x?page=2');
}
console.log('Genre paging: OK');
