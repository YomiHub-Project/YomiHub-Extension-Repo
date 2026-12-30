// 0.1.5: kiểm mọi mục trang chủ (trang 1, trang 2) và 2 thể loại đầu của từng nguồn: có mục, trang 2 khác trang 1, hai mục không trùng hệt nhau.
// Dùng: node tools/test/tabs-check.mjs id1,id2 [--conc 4] [--out tệp.json]   (đọc .build/, nhớ build trước)
import fs from 'node:fs'; import dns from 'node:dns'; dns.setDefaultResultOrder('ipv4first');
const { makeEngineFor } = await import('../../.build/_runtime.mjs');
const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
const ids = a[0].split(','), conc = +(opt('--conc') || 4), out = []; let k = 0;
const T = (p, ms = 25000) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('quá giờ')), ms).unref())]);
async function one(id) {
  const m = await import('../../.build/test/' + id + '.mjs'), eng = makeEngineFor(m.META, m.SCRIPTS, {}), r = { id, tabs: [], genres: 0, notes: [] };
  const get = async (t, p) => { try { const x = await T(eng.list(eng.scriptFile(t.script), t.input, p)); return x.items.map(i => i.url || i.link); } catch (e) { return String(e.message || e).slice(0, 90); } };
  let tabs = []; try { tabs = await T(eng.tabs()); } catch (e) { r.notes.push('tabs: ' + e.message); }
  const seen = {};
  for (const t of tabs.slice(0, 8)) {
    const x = await get(t, 1), n = t.title || t.name;
    if (typeof x === 'string') { r.tabs.push(n + ': LỖI ' + x); r.notes.push(n + ' lỗi'); continue; }
    const y = x.length ? await get(t, 2) : [], same = Array.isArray(y) && y.length && y.join() === x.join();
    r.tabs.push(`${n}: ${x.length}/${Array.isArray(y) ? y.length : 'lỗi'}`);
    if (!x.length) r.notes.push(n + ' trống'); if (same) r.notes.push(n + ' trang 2 trùng trang 1');
    const key = x.join(); if (x.length && seen[key]) r.notes.push(`${n} trùng ${seen[key]}`); seen[key] = n;
  }
  try { const g = await T(eng.genres()); r.genres = g.length; for (const t of g.slice(0, 2)) { const x = await get(t, 1); if (typeof x === 'string' || !x.length) r.notes.push('thể loại ' + (t.title || t.name) + ' ' + (typeof x === 'string' ? x : 'trống')); } } catch (e) { r.notes.push('thể loại: ' + e.message); }
  out.push(r); console.log((r.notes.length ? 'XEM ' : 'ĐẠT ') + id + ' | ' + r.tabs.join('; ') + ' | thể loại ' + r.genres + (r.notes.length ? ' | ' + r.notes.join('; ') : ''));
}
await Promise.all(Array.from({ length: conc }, async () => { while (k < ids.length) { const id = ids[k++]; try { await one(id); } catch (e) { console.log('LỖI ' + id + ' ' + e.message); } } }));
if (opt('--out')) fs.writeFileSync(opt('--out'), JSON.stringify(out, null, 1)); process.exitCode = 0; setTimeout(() => process.exit(), 50);
