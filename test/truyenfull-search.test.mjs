import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const item = '<div class="list-truyen"><div itemscope><h3 class="truyen-title"><a href="/truyen/">Tên truyện</a></h3><span class="author">Tác giả</span><img class="cover" src="/cover.jpg"></div></div>';

function search(source, html) {
  const context = {
    load() {},
    BASE_URL: 'https://truyenfull.live',
    fetch: () => ({ ok: true, html: () => parseHtml(html, 'https://truyenfull.live') }),
    Response: { success: (items, next) => ({ items, next }) },
  };
  vm.runInNewContext(source, context);
  return context.execute('Tên truyện', '1');
}

for (const id of ['truyenfull', 'truyenfulln']) {
  const source = fs.readFileSync(new URL(`../sources/${id}/src/search.js`, import.meta.url), 'utf8');
  const single = search(source, item);
  assert.equal(single.items.length, 1);
  assert.equal(single.items[0].name, 'Tên truyện');
  assert.equal(single.next, null);

  const empty = search(source, '<div class="list-truyen"></div>');
  assert.equal(empty.items.length, 0);
  assert.equal(empty.next, null);

  const multiple = search(source, item + '<ul class="pagination"><li class="active">1</li><li>2</li></ul>');
  assert.equal(multiple.items.length, 1);
  assert.equal(multiple.next, '2');
}
console.log('Truyenfull search pagination: OK');
