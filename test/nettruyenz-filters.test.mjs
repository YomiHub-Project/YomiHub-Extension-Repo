import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const requests = [];
const html = `
  <ul class="nav">
    <li><a href="/tim-truyen/">Tất cả</a></li>
    <li><a href="/tim-truyen/action-95">Action</a></li>
    <li><a href="/tim-truyen/adventure">Adventure</a></li>
    <li><a href="/tim-truyen/action-95">Action</a></li>
  </ul>
  <div class="items"><div class="item"><figure>
    <div class="image"><a href="/truyen-tranh/test"><img alt="Test" src="/cover.jpg"></a></div>
    <figcaption><h3><a href="/truyen-tranh/test">Test</a></h3></figcaption>
  </figure></div></div>`;
const context = {
  load() {},
  fetch(url) {
    requests.push(new URL(url));
    return { ok: true, html: () => parseHtml(html, url) };
  },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }) },
};
const base = [
  read('../sources/nettruyenz/src/config.js'),
  read('../lib/lib_common.js'),
  read('../lib/lib_generic.js'),
];

vm.runInNewContext([...base, read('../sources/nettruyenz/src/genre.js')].join('\n'), context);
const genres = context.execute().data;
assert.deepEqual(Array.from(genres, g => g.title), ['Action', 'Adventure']);
assert.equal(requests.at(-1).pathname, '/tim-truyen');
assert.equal(genres[0].input, 'https://nettruyenar.com/tim-truyen/action-95');
assert.equal(genres[0].script, 'search.js');

vm.runInNewContext(read('../sources/nettruyenz/src/search.js'), context);
assert.equal(context.execute(genres[0].input, '2').data[0].name, 'Test');
assert.equal(requests.at(-1).pathname, '/tim-truyen/action-95');
assert.equal(requests.at(-1).searchParams.get('page'), '2');
for (const [status, code] of [['ongoing', '1'], ['completed', '2']]) {
  assert.equal(context.execute('Nàng Sói', '2', { status }).data[0].name, 'Test');
  assert.equal(requests.at(-1).searchParams.get('keyword'), 'Nàng Sói');
  assert.equal(requests.at(-1).searchParams.get('page'), '2');
  assert.equal(requests.at(-1).searchParams.get('status'), code);
}
context.execute('Nàng Sói', '', {});
assert.equal(requests.at(-1).searchParams.has('status'), false);

vm.runInNewContext(read('../sources/nettruyenz/src/browse.js'), context);
for (const [tab, code] of [['Đang tiến hành', '1'], ['Hoàn thành', '2']]) {
  assert.equal(context.execute(tab, '2').data[0].name, 'Test');
  assert.equal(requests.at(-1).searchParams.get('page'), '2');
  assert.equal(requests.at(-1).searchParams.get('status'), code);
}
console.log('NetTruyenZ genres, status and pagination: OK');
