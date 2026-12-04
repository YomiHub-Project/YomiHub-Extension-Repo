// 0.1.1: run the Mangayomi/YomiHub build (repo/mangayomi/<id>.js) of every source that PASSES run-tests (vBook engine),
// to find sources that work on other apps but fail in YomiHub. node --import ./tools/test/dnspre.mjs tools/test/mgtest.mjs (0.1.1: moved from _work/v011, called by build_all.ps1)
import fs from 'node:fs'; import { loadMangayomi } from './host-sim.mjs';
const tr = JSON.parse(fs.readFileSync('data/test-results.json', 'utf8')).results.filter(r => r.pass);
const idx = JSON.parse(fs.readFileSync('repo/index.json', 'utf8'));
const listed = new Set(idx.filter(e => /repo\/mangayomi\//.test(e.pkgPath || '')).map(e => e.pkgPath.replace(/.*\/|\.js$/g, '')));
const ids = tr.map(r => r.id).filter(id => fs.existsSync('repo/mangayomi/' + id + '.js'));
const T = (p, ms, w) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout ' + w)), ms))]);
const out = []; let i = 0;
async function one(id) { const r = { id, type: tr.find(x => x.id === id).type, inYomiHubIndex: listed.has(id) }; const t0 = Date.now();
  try { const m = loadMangayomi(id); const p = await T(m.getPopular(1), 60000, 'popular'); r.popular = p.list.length; const f = p.list[0];
    if (!f) throw new Error('popular: 0 items');
    const d = await T(m.getDetail(f.link), 60000, 'detail'); const eps = d.episodes || d.chapters || []; r.eps = eps.length; if (!eps.length) throw new Error('detail: 0 episodes/chapters');
    const e = eps[eps.length - 1];
    if (r.type === 'video') { const v = await T(m.getVideoList(e.url), 60000, 'videos'); r.videos = v.length; if (!v.length) throw new Error('getVideoList: 0 streams'); r.v0 = String(v[0].url).slice(0, 100); }
    else if (r.type === 'comic') { const pg = await T(m.getPageList(e.url), 60000, 'pages'); r.pages = pg.length; if (!pg.length) throw new Error('getPageList: 0 pages'); }
    else { const c = await T(m.getHtmlContent(f.name, e.url), 60000, 'content'); r.content = String(c).length; if (r.content < 50) throw new Error('getHtmlContent: content too short ' + r.content); }
    r.ok = true; } catch (e) { r.ok = false; r.err = String(e && e.message || e).slice(0, 300); }
  r.ms = Date.now() - t0; out.push(r); console.log(JSON.stringify(r).slice(0, 260)); }
async function worker() { while (i < ids.length) await one(ids[i++]); }
await Promise.all(Array.from({ length: 6 }, worker));
fs.writeFileSync('data/mangayomi-test-results.json', JSON.stringify(out, null, 1)); console.log('MG PASS', out.filter(x => x.ok).length, '/', out.length);
