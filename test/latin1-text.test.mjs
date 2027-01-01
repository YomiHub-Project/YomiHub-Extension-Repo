// 0.1.7.1: Mangayomi/YomiHub give UTF-8 answers without a charset as Latin-1 text
import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnv } from '../runtime/vbook.js';
const latin = s => Buffer.from(s, 'utf8').toString('latin1');
async function read(text, type = 'application/json') {
  const env = createEnv({ request: async r => ({ status: 200, url: r.url, headers: { 'content-type': type }, text }), log() {}, storageGet: () => null, storageSet() {} }, { name: 't', base: 'https://x.test' });
  return (await env.fetch('https://x.test/a')).text();
}
test('UTF-8 read as Latin-1 is repaired', async () => {
  const s = '{"content":"Được. Đừng làm hỏng chuyện. 100% 😀"}';
  assert.equal(await read(latin(s)), s);
});
test('correct text and real Latin-1 stay as they are', async () => {
  for (const s of ['Được rồi', 'plain 100%', 'café crème', 'naïve Ã', '']) assert.equal(await read(s), s);
});
