// 0.1.7 — run-tests chỉ mở chương / tập ĐẦU của mỗi nguồn. Trang cho đọc thử chương 1 rồi đòi đăng nhập vẫn được tính là đạt.
// Công cụ này mở chương giữa và chương cuối của các nguồn đang đạt.
//   node tools/test/deep-check.mjs --in ket-qua-run-tests.json [--dns 1.1.1.1,8.8.8.8] [--conc 8] [--only a,b] [--type novel] [--out f.json]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (opt('--dns')) {
  const dns = await import('node:dns'), R = new dns.Resolver(); R.setServers(opt('--dns').split(','));
  const orig = dns.default.lookup;
  dns.default.lookup = function (host, o, cb) {
    if (typeof o === 'function') { cb = o; o = {}; } if (typeof o === 'number') o = { family: o }; o = o || {};
    if (host === 'localhost' || /^[\d.]+$|:/.test(host)) return orig.call(this, host, o, cb);
    R.resolve4(host, (e, a) => e || !a || !a.length ? orig.call(this, host, o, cb) : o.all ? cb(null, a.map(x => ({ address: x, family: 4 }))) : cb(null, a[0], 4));
  };
}
const { h2fetch } = await import('./streamprobe.mjs'); globalThis.__kmnH2 = h2fetch;
const dir = path.join(ROOT, '.build'), { makeEngineFor } = await import(pathToFileURL(path.join(dir, '_runtime.mjs')).href);
const only = opt('--only') && new Set(opt('--only').split(',')), type = opt('--type');
const list = JSON.parse(fs.readFileSync(path.resolve(opt('--in') || 'test-results.json'), 'utf8')).results
  .filter(r => r.pass && (!only || only.has(r.id)) && (!type || r.type === type));
const limit = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('quá ' + ms / 1000 + ' giây')), ms))]);
async function one(r) {
  const o = { id: r.id, type: r.type, checks: [] };
  try {
    const m = await import(pathToFileURL(path.join(dir, 'test', r.id + '.mjs')).href), eng = makeEngineFor(m.META, m.SCRIPTS, { log: () => {} });
    const ch = await limit(eng.chapters(r.steps.chapters.from || r.steps.popular.first.link), 90000); o.n = ch.length;
    const at = [...new Set([Math.min(1, ch.length - 1), ch.length >> 1, ch.length - 1])].filter(i => i > 0);
    for (const i of at) {
      const c = { i: i + 1, name: String(ch[i].name || '').slice(0, 60) };
      try {
        if (r.type === 'novel') { const h = (await limit(eng.content(ch[i].url), 60000)).html; c.len = h.replace(/<[^>]+>/g, '').trim().length; c.ok = c.len >= 50 || /<img\b/i.test(h); }
        else if (r.type === 'comic') { c.len = (await limit(eng.pages(ch[i].url), 60000)).length; c.ok = c.len > 0; }
        else { c.len = (await limit(eng.videos(ch[i].url), 60000)).length; c.ok = c.len > 0; }
      } catch (e) { c.ok = false; c.error = String(e.message || e).slice(0, 200); }
      o.checks.push(c);
    }
  } catch (e) { o.error = String(e.message || e).slice(0, 200); }
  const bad = o.checks.filter(c => !c.ok); o.ok = !o.error && !bad.length;
  console.log((o.ok ? 'ĐẠT   ' : 'TRƯỢT ') + r.id + ' ' + (o.n || 0) + ' mục ' + o.checks.map(c => '#' + c.i + (c.ok ? '✓' : '✗')).join(' ') + (o.error ? ' ' + o.error : '') + (bad[0] ? ' — ' + (bad[0].error || 'nội dung ' + bad[0].len) : ''));
  return o;
}
const out = []; let k = 0;
await Promise.all(Array.from({ length: +(opt('--conc') || 8) }, async () => { while (k < list.length) out.push(await one(list[k++])); }));
if (opt('--out')) fs.writeFileSync(path.resolve(opt('--out')), JSON.stringify(out.sort((a, b) => a.id.localeCompare(b.id)), null, 1));
console.log(`ĐẠT ${out.filter(o => o.ok).length}/${out.length}`); process.exit(0);
