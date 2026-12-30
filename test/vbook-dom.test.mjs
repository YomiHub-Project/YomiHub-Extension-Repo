// 0.1.5: vBook/LeechText elements lack is()/ownText()/closest(); the shared templates must not need them.
// Run: node --test test/vbook-dom.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import { parseHtml } from '../runtime/dom.js';
const MISSING = ['is', 'ownText', 'closest', 'hasClass', 'nextElementSibling'];
const wrap = (o) => (!o || typeof o !== 'object') ? o : new Proxy(o, { get(t, k) { if (MISSING.includes(k)) return undefined; const v = t[k]; return typeof v === 'function' ? (...a) => wrap(v.apply(t, a)) : v; } });
const ctx = vm.createContext({ BASE_URL: 'https://a.test', console });
for (const f of ['lib/lib_common.js', 'lib/lib_generic.js']) vm.runInContext(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^load\(.*$/gm, ''), ctx);
const X = vm.runInContext('X', ctx);
const doc = wrap(parseHtml('<div class="i"><img data-src="/c/1.jpg"><a href="/t/1">Tên &amp; truyện <span>Mới</span></a></div>', 'https://a.test'));
test('css@img works on the <img> itself and on its container', () => {
  assert.equal(X.pick(doc, 'img@img'), 'https://a.test/c/1.jpg');
  assert.equal(X.pick(doc, 'div.i@img'), 'https://a.test/c/1.jpg');
  assert.equal(X.pick(doc, 'a@img'), '');
});
test('css@own works without ownText()', () => { assert.equal(X.pick(doc, 'a@own'), 'Tên & truyện'); });
