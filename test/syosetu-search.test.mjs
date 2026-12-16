import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../sources/syosetu/src/search.js', import.meta.url), 'utf8');
const response = {
  code: 0,
  data: [
    { link: 'https://ncode.syosetu.com/novelview/infotop/ncode/n7333lb/' },
    { link: 'https://ncode.syosetu.com/n1765nd/' },
    { link: 'https://example.com/novelview/infotop/ncode/n7333lb/' },
  ],
  data2: '2',
};
const context = { load() {}, X: { search: () => response } };
vm.runInNewContext(source, context);
const result = context.execute('test', 1);
assert.equal(result.data[0].link, 'https://ncode.syosetu.com/n7333lb/');
assert.equal(result.data[1].link, 'https://ncode.syosetu.com/n1765nd/');
assert.equal(result.data[2].link, 'https://example.com/novelview/infotop/ncode/n7333lb/');
assert.equal(result.data2, '2');
console.log('Syosetu search links: OK');
