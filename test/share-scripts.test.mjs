// The build shares the common start of a source's scripts (tools/build/share.mjs): results must equal separate copies.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shareScripts } from '../tools/build/share.mjs';

const LIB = 'var BASE = "b"; var X = { n: 0, up: function () { X.n++; return tag(X.n); } };\nfunction tag(v) { return BASE + v; }\n';
const RET = "\nreturn typeof execute === 'function' ? execute : undefined;";
async function check(scripts, sync = false) {
  const list = Object.entries(scripts).map(([key, code]) => ({ key, code }));
  const r = shareScripts(list, sync), F = sync ? Function : (async () => { }).constructor;
  for (const { key, code } of list) {
    const own = r.alone.find(x => x.key === key);
    const got = own ? await new F(own.code)() : await new F('__key', r.shared)(key);
    const want = await new F(code + RET)();
    // twice: every call must start from fresh variables
    for (let i = 0; i < 2; i++) assert.deepEqual(await got('q'), await want('q'), key);
  }
  return r;
}

test('scripts with a common start share it and give the same results', async () => {
  for (const sync of [false, true]) {
    const r = await check({ a: LIB + 'function execute(q) { return q + X.up(); }', b: LIB + 'var z = 2; function execute(q) { return z + X.up(); }', c: LIB + 'var z = 2; function execute() { return tag(z); }' }, sync);
    assert.deepEqual(r.keys, ['a', 'b', 'c']);
    assert.equal(r.shared.split('function tag').length, 2);
  }
});
test('a script that redefines a name of the common start keeps its own copy', async () => {
  const r = await check({ a: LIB + 'function execute() { return X.up(); }', b: LIB + 'function execute() { return X.up() + 1; }', c: LIB + 'function tag(v) { return "mine" + v; } function execute() { return X.up(); }', d: LIB + 'if (1) { var BASE = "k"; } function execute() { return X.up(); }' });
  assert.deepEqual(r.alone.map(x => x.key).sort(), ['c', 'd']);
});
test('identical scripts, one script inside another, nothing in common, no execute', async () => {
  await check({ a: LIB + 'function execute() { return 1; }', b: LIB + 'function execute() { return 1; }', c: LIB + 'function execute() { return 2; }' });
  await check({ a: 'var a = 1; function execute() { return a; }', b: 'var a = 1; function execute() { return a; } a = 5;' });
  const r = await check({ a: 'function execute() { return 1; }', b: 'function execute() { return 2; }' });
  assert.equal(r.shared, null);
  const n = shareScripts([{ key: 'a', code: LIB }, { key: 'b', code: LIB + 'function execute() { return 1; }' }]);
  assert.equal(await new (async () => { }).constructor('__key', n.shared)('a'), undefined);
});
