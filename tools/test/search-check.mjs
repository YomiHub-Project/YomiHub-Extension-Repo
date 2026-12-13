// 0.1.2: kiểm tìm kiếm bằng TỪ KHOÁ THẬT (run-tests chỉ thử 2 từ đầu của tên mục popular nên không bắt được lỗi
// tìm tên dài / romaji như log YomiHub). Với mỗi cặp id=truy vấn: search → kết quả đầu → detail → chapters →
// videos/pages/content (+ stream với --stream).
// Usage: node tools/test/search-check.mjs [--dns 1.1.1.1,8.8.8.8] [--stream] [--out file] "id=query" "id=query" ...
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2); const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (opt('--dns')) {
  const dns = await import('node:dns'); const R = new dns.Resolver(); R.setServers(opt('--dns').split(','));
  const orig = dns.default.lookup;
  dns.default.lookup = function (host, o, cb) {
    if (typeof o === 'function') { cb = o; o = {}; } if (typeof o === 'number') o = { family: o }; o = o || {};
    if (host === 'localhost' || /^[\d.]+$|:/.test(host)) return orig.call(this, host, o, cb);
    R.resolve4(host, (e, a4) => (!e && a4 && a4.length) ? (o.all ? cb(null, a4.map(a => ({ address: a, family: 4 }))) : cb(null, a4[0], 4)) : orig.call(this, host, o, cb));
  };
}
const sp = await import('./streamprobe.mjs'); globalThis.__kmnH2 = sp.h2fetch;
const STREAM = args.includes('--stream');
const dir = path.join(ROOT, '.build');
const { makeEngineFor } = await import(pathToFileURL(path.join(dir, '_runtime.mjs')).href);
const pairs = args.filter((a, i) => a.includes('=') && !(i > 0 && ['--dns', '--out'].includes(args[i - 1])));
const T = (p, ms, w) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout ' + w)), ms))]);
const out = [];
for (const pq of pairs) {
  const k = pq.indexOf('='); const id = pq.slice(0, k); const q = pq.slice(k + 1);
  const r = { id, q, steps: {} }; const t0 = Date.now();
  const step = async (n, fn) => { const s = Date.now(); try { const v = await T(fn(), 90000, n); r.steps[n] = { ok: true, ms: Date.now() - s, ...v }; return v; } catch (e) { r.steps[n] = { ok: false, ms: Date.now() - s, error: String(e.message || e).slice(0, 300) }; return null; } };
  try {
    const mod = await import(pathToFileURL(path.join(dir, 'test', id + '.mjs')).href);
    const eng = makeEngineFor(mod.META, mod.SCRIPTS, { log: () => {} }); const type = mod.META.type;
    const s = await step('search', async () => { const x = await eng.search(q, 1); if (!x.items.length) throw new Error('0 items'); return { n: x.items.length, top: x.items.slice(0, 3).map(i => i.name + ' <' + i.link + '>') , first: x.items[0] }; });
    if (s) {
      await step('detail', async () => { const d = await eng.detail(s.first.link); if (!d.name) throw new Error('no name'); return { name: d.name }; });
      const ch = await step('chapters', async () => { const c = await eng.chapters(s.first.link); if (!c.length) throw new Error('0 chapters'); return { n: c.length, first: c[0] }; });
      if (ch) {
        if (type === 'video') { const v = await step('videos', async () => { const v = await eng.videos(ch.first.url); if (!v.length) throw new Error('0 streams'); return { n: v.length, v0: v[0] }; });
          if (v && STREAM) await step('stream', async () => { const p = await sp.probeStream(v.v0, globalThis.fetch, sp.h2fetch); if (!p.ok) throw new Error(p.error || ('HTTP ' + p.status)); return { status: p.status, kind: p.kind }; }); }
        else if (type === 'comic') await step('pages', async () => { const p = await eng.pages(ch.first.url); if (!p.length) throw new Error('0 pages'); return { n: p.length }; });
        else await step('content', async () => { const c = await eng.content(ch.first.url); const l = c.html.replace(/<[^>]+>/g, '').trim().length; if (l < 50) throw new Error('short ' + l); return { len: l }; });
      }
    }
  } catch (e) { r.error = String(e.message || e); }
  r.ms = Date.now() - t0; r.pass = Object.values(r.steps).length > 1 && Object.values(r.steps).every(s => s.ok);
  console.log((r.pass ? 'PASS ' : 'FAIL ') + id + ' "' + q + '" ' + Object.entries(r.steps).map(([k, v]) => k + (v.ok ? '✓' : '✗(' + (v.error || '') + ')')).join(' ') + ' ' + r.ms + 'ms' + (r.steps.search && r.steps.search.top ? '\n    ' + r.steps.search.top.join('\n    ') : ''));
  out.push(r);
}
if (opt('--out')) fs.writeFileSync(path.resolve(opt('--out')), JSON.stringify({ date: new Date().toISOString(), pass: out.filter(r => r.pass).length, total: out.length, results: out }, null, 1));
process.exit(0);
