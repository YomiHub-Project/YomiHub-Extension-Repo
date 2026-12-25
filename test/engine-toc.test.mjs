// Mục lục nhiều trang: giữ đúng thứ tự ở bản bất đồng bộ, và bản đồng bộ (Rhino) không còn Promise
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { VBookEngine } from '../runtime/engine.js';

test('mục lục nhiều trang giữ đúng thứ tự', async () => {
  const e = Object.create(VBookEngine.prototype);
  Object.defineProperty(e, 'base', { value: 'https://a.test' });
  Object.assign(e, { meta: { type: 'novel' }, decanon: u => u, canon: u => u, has: () => true });
  e.run = async (name, u) => {
    if (name === 'page') return { data: ['1', '2', '3', '4', '5', '6', '7'] };
    await new Promise(r => setTimeout(r, 20 - 2 * u));
    return { data: [{ name: 'Chương ' + u, url: 'https://a.test/' + u }] };
  };
  assert.deepEqual((await e.chapters('x')).map(c => c.name), [1, 2, 3, 4, 5, 6, 7].map(i => 'Chương ' + i));
});

test('bước dựng bản Rhino bỏ hết await và Promise.all', () => {
  const b = fs.readFileSync(new URL('../tools/build/build-all.mjs', import.meta.url), 'utf8');
  const line = b.split('\n').find(l => l.includes("replace(/\\bawait\\s+/g, '')"));
  assert.ok(line.includes('Promise'), 'thiếu bước bỏ Promise.all');
});
