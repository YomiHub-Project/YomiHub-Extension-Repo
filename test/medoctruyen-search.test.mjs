// 0.1.7: Mê Đọc Truyện now reads xemtruyenchu.com (medoctruyen.vn redirects there); old saved links keep working.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const B = 'https://xemtruyenchu.com';
const card = s => `<article><a href="/truyen/${s}"><img src="https://anh.example/${s}.webp"></a><h3><a href="/truyen/${s}">Truyện ${s}</a></h3><p>Tác giả</p></article>`;
const pages = {
  '/kham-pha': Array.from({ length: 8 }, (_, i) => card('t' + i)).join('') + '<a href="/kham-pha?the-loai=do-thi">Đô thị<!-- --> <span>1.234</span></a>',
  '/kham-pha?q=ki%E1%BA%BFm': card('kiem-lai'),
  '/truyen/kiem-lai': '<header><img referrerpolicy="no-referrer" src="https://anh.example/b.webp"><h1>Kiếm Lai</h1><p>Tác giả <span>Phong Hỏa</span></p></header><a href="/truyen/kiem-lai/muc-luc/1">1</a><a href="/truyen/kiem-lai/muc-luc/2">2</a>',
  '/truyen/kiem-lai/muc-luc/2': '<a href="/truyen/kiem-lai/chuong/341">mới nhất</a><ul><li><a href="/truyen/kiem-lai/chuong/101"><span>101</span><span class="min-w-0 truncate">Chương 101: A</span><span>1 năm trước</span></a></li></ul>',
  '/truyen/kiem-lai/chuong/3': '<h1 class="x">Mặt trời mọc</h1><div class="than-chuong mt-10">Đoạn một.\n\n&quot;Đoạn hai&quot;</div>',
  '/truyen/kiem-lai/chuong/4': '<h1>Khoá</h1>',
};
const context = {
  load() {},
  Html: { parse: h => parseHtml(h, B) },
  fetch(url) {
    const body = pages[url.replace(B, '')];
    return { ok: !!body, status: body ? 200 : 404, html: () => parseHtml(body || '', url), text: () => body || '' };
  },
  Response: { success: (data, data2) => ({ code: 0, data, data2 }), error: m => ({ code: 1, data: m }) },
};
const run = (script, ...args) => {
  vm.runInNewContext(['../sources/medoctruyen/src/config.js', '../lib/lib_common.js', '../lib/lib_generic.js', `../sources/medoctruyen/src/${script}.js`].map(read).join('\n'), context);
  return context.execute(...args);
};
let r = run('browse', 'Khám phá', 1);
assert.equal(r.data.length, 8);
assert.equal(r.data2, '2');
r = run('search', 'kiếm', 1);
assert.equal(r.data[0].name, 'Truyện kiem-lai');
assert.equal(r.data[0].link, B + '/truyen/kiem-lai');
assert.equal(r.data2, '');
assert.deepEqual({ ...run('genre').data[0] }, { title: 'Đô thị', input: B + '/kham-pha?the-loai=do-thi', script: 'search.js' });
for (const link of ['https://medoctruyen.vn/kiem-lai', B + '/truyen/kiem-lai']) {
  r = run('detail', link).data;
  assert.equal(r.name, 'Kiếm Lai');
  assert.equal(r.author, 'Phong Hỏa');
  assert.equal(r.cover, 'https://anh.example/b.webp');
  assert.deepEqual(Array.from(run('page', link).data), [B + '/truyen/kiem-lai/muc-luc/1', B + '/truyen/kiem-lai/muc-luc/2']);
}
assert.deepEqual(Array.from(run('toc', B + '/truyen/kiem-lai/muc-luc/2').data, c => ({ ...c })), [{ name: 'Chương 101: A', url: B + '/truyen/kiem-lai/chuong/101', host: B }]);
for (const link of ['https://medoctruyen.vn/kiem-lai/chuong-3?sid=1&cid=2', B + '/truyen/kiem-lai/chuong/3']) {
  r = run('chap', link);
  assert.equal(r.data, '<p>Đoạn một.</p>\n<p>&quot;Đoạn hai&quot;</p>');
  assert.equal(r.data2, 'Chương 3: Mặt trời mọc');
}
assert.equal(run('chap', B + '/truyen/kiem-lai/chuong/4').code, 1);
assert.equal(run('detail', B + '/kham-pha').code, 1);
console.log('Mê Đọc Truyện: OK');
