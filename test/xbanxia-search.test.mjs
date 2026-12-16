import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const source = fs.readFileSync(new URL('../sources/xbanxiarepoduongden/src/search.js', import.meta.url), 'utf8');
const base = 'https://www.xbanxia.cc';
let doc = parseHtml('<div class="book-describe"><h1>Target</h1></div>', `${base}/books/98232.html`);
const context = {
  load() {},
  BASE_URL: base,
  G: { search: '/search', d_title: 'div.book-describe h1' },
  C: {
    isUrl: value => /^https?:\/\//.test(value),
    page: value => Number(value || 1),
    html: () => doc,
    fix: value => value || '',
    next: value => value ? '2' : '',
  },
  X: {
    url: () => `${base}/search`,
    items: current => current.select('li.pop-book2').size() ? [{ name: 'List item', link: `${base}/books/1.html` }] : [],
    pick: (current, selector) => selector ? current.select(selector).text() : '',
    search: key => ({ code: 0, data: [{ name: 'URL navigation', link: key }] }),
  },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }) },
};
vm.runInNewContext(source, context);
assert.equal(context.execute('Target', 1).data[0].link, `${base}/books/98232.html`);
doc = parseHtml('<div class="book-describe"><h1>Target</h1></div>', 'https://other.example/books/98232.html');
assert.equal(context.execute('Target', 1).data.length, 0);
doc = parseHtml('<li class="pop-book2">List item</li>', `${base}/search`);
assert.equal(context.execute('List', 1).data[0].name, 'List item');
assert.equal(context.execute(`${base}/list/1_1.html`, 2).data[0].link, `${base}/list/1_2.html`);
console.log('Xbanxia search redirects: OK');
