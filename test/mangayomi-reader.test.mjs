// 0.1.5: Mangayomi's paged reader shows no image on Android <= 10 (NDK AImageDecoder needs API 30) -> "#.gif" workaround
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const TAIL = fs.readFileSync(new URL('../hosts/mangayomi.tail.js', import.meta.url), 'utf8');
const PAGES = ['https://i.x/1.jpg?r=1', 'https://i.x/2.gif', 'https://i.x/3.jpg#a'];

function make({ ua, mode = '', itemType = 0, mangayomi = true, store = {} }) {
  let asked = 0;
  class SharedPreferences {
    get(k) { return k === 'READER_FIX' ? mode : ''; }
    getString(k, d) { return k in store ? store[k] : d; }
    setString(k, v) { store[k] = v; }
  }
  const ctx = vm.createContext({
    MProvider: class { }, Client: class { }, SharedPreferences, console,
    evaluateJavascriptViaWebview: async () => { asked++; return ua; },
    ...(mangayomi ? { createHlsProxyUrl: async () => '' } : {}),
    __VB: { UA: 'UA', META: { source: 'https://x', itemType }, create: () => ({ decanon: u => u, pages: async () => PAGES }) },
  });
  vm.runInContext(TAIL + '\nthis.ext = new DefaultExtension();', ctx);
  return { run: async () => (await ctx.ext.getPageList('https://x/c1')).map(p => p.url), asked: () => asked, store, ext: ctx.ext };
}
const W = v => `Mozilla/5.0 (Linux; Android ${v} Build/QP1A; wv) AppleWebKit/537.36`;
const FIXED = ['https://i.x/1.jpg?r=1#.gif', 'https://i.x/2.gif', 'https://i.x/3.jpg#a&.gif'];

test('Android 10 and older: page addresses are marked, the version is asked once', async () => {
  const a = make({ ua: W('10; SM-N960N') });
  assert.deepEqual([...await a.run()], FIXED); assert.deepEqual([...await a.run()], FIXED);
  assert.equal(a.asked(), 1);
  assert.deepEqual([...await make({ ua: W('8.1.0; X') }).run()], FIXED);
});
test('Android 11+, reduced user agent, desktop, YomiHub: addresses stay as they are', async () => {
  for (const o of [{ ua: W('14; SM-S918B') }, { ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36' }, { ua: 'Mozilla/5.0 (Windows NT 10.0)' }, { ua: W('10; SM-N960N'), mangayomi: false }])
    assert.deepEqual([...await make(o).run()], PAGES);
});
test('setting on / off wins, no answer is only retried once', async () => {
  assert.deepEqual([...await make({ ua: W('14; X'), mode: 'on' }).run()], FIXED);
  assert.deepEqual([...await make({ ua: W('10; X'), mode: 'off' }).run()], PAGES);
  const n = make({ ua: '' }); for (let i = 0; i < 4; i++) assert.deepEqual([...await n.run()], PAGES);
  assert.equal(n.asked(), 2);
  assert.ok(make({ ua: '' }).ext.getSourcePreferences().some(p => p.key === 'READER_FIX'));
  assert.ok(!make({ ua: '', itemType: 1 }).ext.getSourcePreferences().some(p => p.key === 'READER_FIX'));
});
