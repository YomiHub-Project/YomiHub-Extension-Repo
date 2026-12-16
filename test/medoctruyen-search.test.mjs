import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const requests = [];
let response = {
  data: [{ slug: 'truyen-thu-nhat', title_translated: 'Truyện thứ nhất', cover_url: 'https://cdn.example/cover.jpg', author_translated: 'Tác giả' }],
  pagination: { total_pages: 2 },
};
const context = {
  load() {},
  fetch(url) {
    requests.push(new URL(url));
    return { ok: true, json: () => response };
  },
  Response: {
    success: (data, data2) => ({ code: 0, data, data2 }),
    error: message => ({ code: 1, message }),
  },
};
vm.runInNewContext([
  read('../sources/medoctruyen/src/config.js'),
  read('../lib/lib_common.js'),
  read('../lib/lib_generic.js'),
  read('../sources/medoctruyen/src/search.js'),
].join('\n'), context);

let result = context.execute('Truyện thứ nhất', 1);
assert.equal(requests.at(-1).pathname, '/api/stories');
assert.equal(requests.at(-1).searchParams.get('q'), 'Truyện thứ nhất');
assert.equal(result.data[0].name, 'Truyện thứ nhất');
assert.equal(result.data[0].link, 'https://medoctruyen.vn/truyen-thu-nhat');
assert.equal(result.data2, '2');
result = context.execute('Truyện thứ nhất', 2);
assert.equal(result.data2, '');
response = { data: [], pagination: { total_pages: 0 } };
result = context.execute('Không có kết quả');
assert.equal(result.data.length, 0);
assert.equal(result.data2, '');
response = { data: null };
assert.equal(context.execute('Lỗi').code, 1);
response = { data: [{ slug: '' }], pagination: { total_pages: 1 } };
assert.equal(context.execute('Lỗi').code, 1);
console.log('Mê Đọc Truyện search API: OK');
