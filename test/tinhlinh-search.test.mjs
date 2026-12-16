import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const requests = [];
const context = {
  load() {},
  fetch(url) {
    requests.push(new URL(url));
    const name = requests.at(-1).searchParams.get('q') || 'Trang chủ';
    const html = `<div class="media m-b-30"><div class="media-left m-r-15"><a href="/truyen/test" title="${name}"></a></div></div>`;
    return { ok: true, html: () => parseHtml(html, url) };
  },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }) },
};
vm.runInNewContext([
  read('../sources/tinhlinh/src/config.js'),
  read('../lib/lib_common.js'),
  read('../lib/lib_generic.js'),
  read('../sources/tinhlinh/src/search.js'),
].join('\n'), context);

for (const query of ['Truyện thứ nhất', 'Truyện thứ hai']) {
  const result = context.execute(query, 2);
  assert.equal(result.data[0].name, query);
  assert.equal(requests.at(-1).searchParams.get('q'), query);
  assert.equal(requests.at(-1).searchParams.get('page'), '2');
}
console.log('Tinh Linh search query: OK');
