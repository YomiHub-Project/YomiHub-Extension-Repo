import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const requests = [];
const context = {
  load() {},
  fetch(url) {
    const request = new URL(url);
    requests.push(request);
    const name = request.pathname === '/tim-kiem'
      ? request.searchParams.get('q')
      : 'Trang chủ';
    const html = `<ul class="grid-cols-1"><li class="rounded-xl border"><h3><a href="/truyen/test">${name}</a></h3></li></ul>`;
    return { ok: true, html: () => parseHtml(html, url) };
  },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }) },
};
vm.runInNewContext([
  read('../sources/webtruyenchu/src/config.js'),
  read('../lib/lib_common.js'),
  read('../lib/lib_generic.js'),
  read('../sources/webtruyenchu/src/search.js'),
].join('\n'), context);

for (const query of ['Truyện thứ nhất', 'Truyện thứ hai']) {
  const result = context.execute(query);
  assert.equal(result.data[0].name, query);
  assert.equal(requests.at(-1).pathname, '/tim-kiem');
  assert.equal(requests.at(-1).searchParams.get('q'), query);
}
console.log('Web Truyện Chữ search query: OK');
