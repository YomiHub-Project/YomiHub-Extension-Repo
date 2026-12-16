import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const html = `
  <article class="uk-grid-small"><a class="uk-link-heading" href="/bai-viet/">Bài viết</a></article>
  <article class="uk-grid-small"><a class="uk-link-heading" href="/truyen/tac-pham/">Tác phẩm</a></article>
`;
const context = {
  load() {},
  fetch(url) { return { ok: true, html: () => parseHtml(html, url) }; },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }) },
};
vm.runInNewContext([
  read('../sources/truyencvio/src/config.js'),
  read('../lib/lib_common.js'),
  read('../lib/lib_generic.js'),
  read('../sources/truyencvio/src/search.js'),
].join('\n'), context);

const result = context.execute('Tác phẩm');
assert.equal(result.data.length, 1);
assert.equal(result.data[0].name, 'Tác phẩm');
assert.equal(result.data[0].link, 'https://truyencv.io/truyen/tac-pham/');
console.log('TruyenCV.io search excludes articles: OK');
