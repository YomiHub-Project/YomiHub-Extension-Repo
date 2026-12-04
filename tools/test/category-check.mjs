// 0.1.1: category check — every extension must appear ONLY in the section of its own type, on every app:
//   Manga (Truyện tranh) only in Manga, Anime (Phim & Video) only in Anime, Novel (Tiểu thuyết) only in Novel.
// Source of truth: sources/<id>/plugin.json -> metadata.type (comic | video | novel), set from sheet "Extension Repo Main".
// Checks the generated indexes in repo/ (run after `npm run build` + APK index). Exit code 1 on any misplaced entry.
// Usage: node tools/test/category-check.mjs [--json data/category-check.json]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const R = p => path.join(ROOT, 'repo', p);
const args = process.argv.slice(2); const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : 'data/category-check.json';
const readJ = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } };

// id -> type, plus lookup helpers by name / base URL (indexes do not always carry the folder id)
const TYPE = {}; const byKey = {};
const norm = s => String(s || '').toLowerCase().replace(/^https?:\/\/(www\.|m\.)?/, '').replace(/[^a-z0-9]/g, '');
for (const id of fs.readdirSync(path.join(ROOT, 'sources'))) {
  const pj = readJ(path.join(ROOT, 'sources', id, 'plugin.json')); if (!pj) continue;
  const m = pj.metadata || pj; TYPE[id] = m.type;
  byKey['id:' + id] = id; byKey['name:' + norm(m.name)] = id;
}
const want = { comic: 'manga', video: 'anime', novel: 'novel' };
const problems = []; const checked = {};
function check(app, section, id, label) {
  checked[app] = (checked[app] || 0) + 1;
  if (!id || !TYPE[id]) return; // YomiHub-only / unknown entry: nothing to compare against
  if (want[TYPE[id]] !== section) problems.push({ app, section, id, type: TYPE[id], label });
}
const idFromPkg = pkg => { const m = /\.kiri([a-z0-9]+)$/.exec(pkg || ''); if (!m) return null; return Object.keys(TYPE).find(i => i.replace(/[^a-z0-9]/g, '') === m[1]) || null; };
const idFromPath = p => { const m = /\/([^\/]+)\.(?:js|zip)$/.exec(p || ''); return m && TYPE[m[1]] ? m[1] : null; };

// 1) Aniyomi / Nekoyomi APK repos (one repo per section) + combined root repo
const secOfPkg = pkg => /\.animeextension\./.test(pkg) ? 'anime' : /\.novelextension\./.test(pkg) ? 'novel' : 'manga';
for (const mod of ['anime', 'manga', 'novel']) {
  for (const e of readJ(R(mod + '/index.min.json')) || []) {
    const id = idFromPkg(e.pkg);
    if (secOfPkg(e.pkg) !== mod) problems.push({ app: 'Aniyomi/Nekoyomi', section: mod, id, type: secOfPkg(e.pkg), label: e.pkg + ' (sai kho)' });
    check('Aniyomi/Nekoyomi ' + mod + '/index.min.json', mod, id, e.pkg);
  }
}
// combined repo: a novel APK (lib 1.4 like manga) would be listed in the Manga section of Aniyomi/Mihon/Nekoyomi
for (const e of readJ(R('index.min.json')) || []) {
  if (/\.novelextension\./.test(e.pkg)) checked['Aniyomi/Nekoyomi index.min.json (tổng hợp)'] = (checked['Aniyomi/Nekoyomi index.min.json (tổng hợp)'] || 0) + 1;
  if (/\.novelextension\./.test(e.pkg)) problems.push({ app: 'Aniyomi/Nekoyomi index.min.json (tổng hợp)', section: 'manga', id: idFromPkg(e.pkg), type: 'novel', label: e.pkg + ' (Novel lọt vào mục Manga)' });
  else check('Aniyomi/Nekoyomi index.min.json (tổng hợp)', secOfPkg(e.pkg), idFromPkg(e.pkg), e.pkg);
}
// 2) Mangayomi / YomiHub: itemType 0 manga, 1 anime, 2 novel (combined index + split files)
const itemSec = { 0: 'manga', 1: 'anime', 2: 'novel' };
for (const e of readJ(R('index.json')) || []) check('Mangayomi/YomiHub index.json', itemSec[e.itemType], idFromPath(e.pkgPath) || byKey['name:' + norm(e.name)], e.name);
for (const [f, sec] of [['mangayomi/anime.json', 'anime'], ['mangayomi/manga.json', 'manga'], ['mangayomi/novel.json', 'novel']]) {
  for (const e of readJ(R(f)) || []) {
    if (itemSec[e.itemType] !== sec) problems.push({ app: 'Mangayomi/YomiHub ' + f, section: sec, id: idFromPath(e.pkgPath), type: itemSec[e.itemType], label: e.name + ' (itemType sai tệp)' });
    check('Mangayomi/YomiHub ' + f, sec, idFromPath(e.pkgPath) || byKey['name:' + norm(e.name)], e.name);
  }
}
// 3) LNReader / IReader: novel only
for (const e of readJ(R('plugins.min.json')) || []) check('LNReader/IReader plugins.min.json', 'novel', String(e.id || '').replace(/^kiritokmn\./, ''), e.name);
// 4) vBook / LeechText: the "type" of each entry must equal the source type (vBook shows comic / novel / video by it)
const vb = readJ(R('plugin.json'));
for (const e of (vb && vb.data) || []) { const id = idFromPath(e.path); checked['vBook/LeechText plugin.json'] = (checked['vBook/LeechText plugin.json'] || 0) + 1; if (id && TYPE[id] && e.type !== TYPE[id]) problems.push({ app: 'vBook/LeechText plugin.json', section: e.type, id, type: TYPE[id], label: e.name }); }
// 5) Aidoku: manga/novel reader, no video source may be listed
const ai = readJ(R('aidoku/index.min.json'));
for (const e of (ai && ai.sources) || []) { const id = String(e.id || '').split('.').pop(); checked['Aidoku index.min.json'] = (checked['Aidoku index.min.json'] || 0) + 1; if (TYPE[id] === 'video') problems.push({ app: 'Aidoku', section: 'manga/novel', id, type: 'video', label: e.name }); }

const out = { date: new Date().toISOString(), checked, problems };
try { fs.writeFileSync(path.join(ROOT, jsonOut), JSON.stringify(out, null, 1)); } catch (e) { }
for (const [k, v] of Object.entries(checked)) console.log(`  ${k}: ${v} mục`);
if (problems.length) { console.log(`CATEGORY FAIL: ${problems.length} tiện ích nằm sai mục`); for (const p of problems) console.log('  ✗', p.app, '| mục', p.section, '|', p.id, '(' + p.type + ')', p.label); process.exit(1); }
console.log('CATEGORY OK: mọi tiện ích chỉ nằm trong đúng mục của nó (Manga / Anime / Novel)');
