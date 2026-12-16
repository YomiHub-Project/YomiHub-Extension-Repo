import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const requests = [];
let response = {
  code: '0000',
  result: {
    list: [{ novel: { novel_no: 2918, novel_name: 'Outside ranking', novel_img: '//cdn.example/cover.jpg' } }],
    total_cnt: 21,
  },
};
const context = {
  load() {},
  fetch(url) {
    requests.push(new URL(url));
    return {
      ok: true,
      json: () => response,
      text: () => '<div class="nv-list-item"><a href="/novel/42"><h3>Existing URL result</h3></a></div>',
    };
  },
  Html: { parse: parseHtml },
  Response: {
    success: (data, data2) => ({ code: 0, data, data2 }),
    error: message => ({ code: 1, message }),
  },
};
vm.runInNewContext([
  read('../sources/novelpiaglobal/src/config.js'),
  read('../lib/lib_common.js'),
  read('../sources/novelpiaglobal/src/search.js'),
].join('\n'), context);

let result = context.execute('Outside ranking', 1);
assert.equal(requests.at(-1).pathname, '/v1/novel/search');
assert.equal(requests.at(-1).searchParams.get('search_val'), 'Outside ranking');
assert.equal(requests.at(-1).searchParams.get('flag_adult'), '0');
assert.equal(result.data[0].name, 'Outside ranking');
assert.equal(result.data[0].link, 'https://global.novelpia.com/novel/2918');
assert.equal(result.data[0].cover, 'https://cdn.example/cover.jpg');
assert.equal(result.data2, '2');
result = context.execute('Outside ranking', 2);
assert.equal(requests.at(-1).searchParams.get('page'), '2');
assert.equal(result.data2, '');
response = { code: '0000', result: { list: [], total_cnt: 0 } };
assert.equal(context.execute('Nothing').data.length, 0);
response = { code: 'error', errmsg: 'API error' };
assert.equal(context.execute('Error').message, 'API error');
response = { code: '0000', result: { list: [{ novel: {} }], total_cnt: 1 } };
assert.equal(context.execute('Invalid').code, 1);
result = context.execute('https://global.novelpia.com/ranking');
assert.equal(result.data[0].name, 'Existing URL result');
assert.equal(result.data[0].link, 'https://global.novelpia.com/novel/42');
console.log('Novelpia Global search API: OK');
