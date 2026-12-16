import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../sources/mattreadingtranslations/src/search.js', import.meta.url), 'utf8');
const items = [{ name: 'First Novel' }, { name: 'Second Story' }];
const context = {
  load() {},
  C: { isUrl: value => /^https?:\/\//.test(value) },
  X: { search: () => ({ code: 0, data: items.slice(), data2: null }) },
};
vm.runInNewContext(source, context);
assert.equal(context.execute(' second ', 1).data[0].name, 'Second Story');
assert.equal(context.execute('not found', 1).data.length, 0);
assert.equal(context.execute('https://example.com/', 1).data.length, 2);
assert.equal(context.execute('', 1).data.length, 2);
console.log('Matt Reading search filtering: OK');
