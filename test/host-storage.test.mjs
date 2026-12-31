// 0.1.7: a value written right after a key was read for the first time must survive in YomiHub's store
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const tail = fs.readFileSync(new URL('../hosts/mangayomi.tail.js', import.meta.url), 'utf8');

// the app's store: reads answer from the first record of a key, a missing key gets an empty record, and writes land later
const appStore = () => {
  const rows = [];
  const save = (row, k, v) => setTimeout(() => { if (row) row.v = v; else rows.push({ k, v }); }, 5);
  const find = k => rows.find(r => r.k === k);
  return { rows, Prefs: class {
    get() { return null; }
    getString(k, d) { const r = find(k); if (!r) { save(null, k, d); return d; } return r.v; }
    setString(k, v) { save(find(k), k, v); }
  } };
};
const open = (app, detail) => {
  const VB = { UA: 'x', META: { source: 'https://site.example', itemType: 1, config: {} }, create: host => ({ detail: async () => detail(host), chapters: async () => [], decanon: u => u }) };
  const C = new Function('MProvider', 'Client', 'SharedPreferences', '__VB', 'console', tail + '\n;return DefaultExtension;')(class {}, class {}, app.Prefs, VB, console);
  return new C();
};
test('a value written right after the first read is read back later', async () => {
  const app = appStore();
  await open(app, h => { assert.equal(h.storageGet('films'), null); h.storageSet('films', 'a|b'); assert.equal(h.storageGet('films'), 'a|b'); return { genres: [] }; }).__eng().detail('u');
  await new Promise(r => setTimeout(r, 20));
  assert.deepEqual(app.rows, [{ k: 'vb_films', v: 'a|b' }]);
  let got; await open(app, h => { got = h.storageGet('films'); h.storageSet('films', 'c'); return {}; }).__eng().detail('u');
  await new Promise(r => setTimeout(r, 20));
  assert.equal(got, 'a|b'); assert.deepEqual(app.rows, [{ k: 'vb_films', v: 'c' }]);
});
