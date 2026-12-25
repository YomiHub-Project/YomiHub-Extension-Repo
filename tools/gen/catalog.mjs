// Saves the home tabs and genres of every source to data/catalog.json; the build packs them into all 9 apps' filter sheets.
// A list that cannot be read keeps its previous entry. Run after `npm run build`, on a network that reaches the sites.
// Usage: node tools/gen/catalog.mjs [--only a,b] [--conc 8]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2); const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const only = opt('--only') ? new Set(opt('--only').split(',')) : null;
const FILE = path.join(ROOT, 'data/catalog.json'), GEN = path.join(ROOT, '.build');
const catalog = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const { makeEngineFor } = await import(pathToFileURL(path.join(GEN, '_runtime.mjs')).href);
const ids = fs.readdirSync(GEN).filter(f => f.endsWith('.scripts.js')).map(f => f.slice(0, -11)).filter(i => !only || only.has(i)).sort();
const clean = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
// menu entries that share the genre links' address on some sites
const MENU = /^(?:trang chủ|home|đăng (?:nhập|ký|xuất)|login|register|thể loại|genres?|categor(?:y|ies)|tất cả|all|xem thêm|xem tất cả|more|view all|tìm kiếm|search|lịch sử|history|theo dõi|liên hệ|contact|giới thiệu|about|menu|quốc gia|new|updates|[#>»]+|\d+)$/i;
const timed = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
async function read(id) {
  const mod = await import(pathToFileURL(path.join(GEN, 'test', id + '.mjs')).href);
  const eng = makeEngineFor({ ...mod.META, tabs: null, genres: null }, mod.SCRIPTS, { timeout: 15000 });
  const e = { ...catalog[id] };
  try { const t = [...new Set((await timed(eng.tabs(), 40000)).map(x => clean(x.title || x.name)).filter(Boolean))]; if (t.length) e.tabs = t; } catch (err) { }
  try {
    const seen = {}, g = [];
    for (const x of await timed(eng.genres(), 40000)) {
      const title = clean(x.title || x.name).replace(/ \(\d+\)$/, ''), input = String(x.input || '');
      if (!title || title.length > 40 || MENU.test(title) || !input || !eng.has(eng.scriptFile(x.script || 'search')) || seen[title.toLowerCase()]) continue;
      seen[title.toLowerCase()] = 1; g.push({ title, input, script: x.script || 'search.js' });
    }
    if (g.length) e.genres = g;
  } catch (err) { }
  if (e.tabs || e.genres) catalog[id] = e;
  console.log(`${id}: ${(e.tabs || []).length} tabs, ${(e.genres || []).length} genres`);
}
let i = 0;
await Promise.all(Array.from({ length: +(opt('--conc') || 8) }, async () => { while (i < ids.length) await read(ids[i++]); }));
fs.writeFileSync(FILE, '{\n' + Object.keys(catalog).sort().map(k => JSON.stringify(k) + ': ' + JSON.stringify(catalog[k])).join(',\n') + '\n}\n');
process.exit(0); // requests of timed-out sources must not keep the process alive
