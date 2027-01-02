// YomiHub 0.5.3 (sheet "YomiHub Update" mục 2): the website extensions that
// used to be bundled inside YomiHub now live in this repo.
//   sources-yomihub/meta.json + <asset>.js + _common.js  (copied from the YomiHub overlay)
//   -> repo/yomihub/<asset>   (self-contained Mangayomi JS: header + _common.js + body)
//   -> entries in repo/index.json with the SAME ids as the old bundled copies
//      (920260001…), so an installed copy is updated from this repo.
// vBook-converted Mangayomi entries for the same website are dropped from
// index.json only (they stay in the vBook / LNReader / Aniyomi formats), so the
// YomiHub/Mangayomi store does not list one site twice.
// Usage: node tools/build/yomihub-sources.mjs   (also run at the end of build-all.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function buildYomihubSources(root, base) {
  const SRC = path.join(root, 'sources-yomihub');
  const OUT = path.join(root, 'repo', 'yomihub');
  if (!fs.existsSync(path.join(SRC, 'meta.json'))) return { added: 0, dropped: [] };
  const meta = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8'));
  const common = fs.readFileSync(path.join(SRC, '_common.js'), 'utf8');
  fs.mkdirSync(OUT, { recursive: true });
  // 0.1.8: the hand-written film sources cut adverts with the same code as the converted ones
  const tail = fs.readFileSync(path.join(root, 'hosts', 'mangayomi.tail.js'), 'utf8').replace(/\r\n/g, '\n');
  const methods = (/ {2}\/\/ <shared>[^\n]*\n([\s\S]*?) {2}\/\/ <\/shared>/.exec(tail) || [])[1], lists = tail.slice(tail.indexOf('// ---- 0.1.8: playlists'));
  if (!methods || !/^\/\/ ---- 0\.1\.8/.test(lists)) throw new Error('hosts/mangayomi.tail.js: shared playlist code not found');
  const cutter = `// ---- 0.1.8: adverts are cut out of the playlist here, not by the app
class YhLists {
  constructor(client) { this.client = client; }
${methods}}
(function () {
  const plain = DefaultExtension.prototype.getVideoList;
  DefaultExtension.prototype.getVideoList = async function (url) {
    const list = await plain.call(this, url);
    if (typeof importScripts === "function") return list; // Samsung TV: its network bridge cuts them
    const yomi = typeof createHlsProxyUrl !== "function", cut = new YhLists(this.client);
    const out = await Promise.all(list.map(async (v) => {
      try { if (/^https?:[^?#]+\\.m3u8/i.test(v.url)) return await cut.__noAds(v, yomi); } catch (e) { console.log("playlist: " + e.message); }
      return v;
    }));
    return [].concat(...out);
  };
})();
${lists}`;
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  // 0.0.4: link every YomiHub-format entry to the repo source of the same website: shared logo + dead-source marking
  const status = fs.existsSync(path.join(root, 'data', 'status.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'data', 'status.json'), 'utf8')) : {};
  const byHost = {};
  for (const id of fs.readdirSync(path.join(root, 'sources'))) {
    try { const pj = JSON.parse(fs.readFileSync(path.join(root, 'sources', id, 'plugin.json'), 'utf8')); for (const u of [pj.metadata.source, ...(((pj.config || {}).DOMAIN || {}).values || [])]) { const h = host(u); if (h && !byHost[h]) byHost[h] = id; } } catch (e) { }
  }
  const entries = [];
  // 0.0.6: Short Video flag for YomiHub 0.5.7 (ShortsDetect reads additionalParams {"shorts": true})
  let shortIds = new Set(); try { shortIds = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data', 'sources.json'), 'utf8')).filter(r => r.short).map(r => r.id)); } catch (e) { }
  const converted = new Set();   // 0.1.6: vBook-converted files shipped under an old YomiHub id (useRepo)
  for (const s of meta.sources) {
    if (s.useRepo) {   // the address follows the repo source, else the same site is listed twice after a domain change (0.1.7: today's address, which the WebView button opens)
      converted.add(`repo/mangayomi/${s.useRepo}.js`);
      try { const pj = JSON.parse(fs.readFileSync(path.join(root, 'sources', s.useRepo, 'plugin.json'), 'utf8')), src = pj.metadata.source; s.baseUrl = ((((pj.config || {}).DOMAIN || {}).moved || {})[src] || src).replace(/\/+$/, ''); } catch (e) { }
    }
    const rid = s.useRepo || byHost[host(s.baseUrl)];
    const isShort = !!(s.short || s.shorts || (rid && shortIds.has(rid)));
    if (rid && fs.existsSync(path.join(root, 'sources', rid, 'icon.png'))) s.iconUrl = `${base}/repo/icons/${rid}.png`;
    if (rid && (status.dead || {})[rid] && !/Ngừng hoạt động/.test(s.name)) { s.name += ' (Ngừng hoạt động)'; s.notes = '⛔ Ngừng hoạt động: ' + status.dead[rid]; }
    // 0.1.0 (26/11): `useRepo: "<sources id>"` — the hand-written YomiHub copy broke (site redesign) while the
    // repo source still passes run-tests: ship the vBook-converted Mangayomi code under the OLD id so installed
    // copies update in place. Header (mangayomiSources) is replaced with this entry.
    let repoCode = null;
    if (s.useRepo) { const f = path.join(root, 'repo', 'mangayomi', s.useRepo + '.js'); if (fs.existsSync(f)) repoCode = fs.readFileSync(f, 'utf8').replace(/^const mangayomiSources = .*\n/, ''); else console.warn('yomihub: useRepo not built: ' + s.useRepo); }
    const body = repoCode ? '' : fs.readFileSync(path.join(SRC, s.asset), 'utf8');
    const m = {
      name: s.name, lang: s.lang, id: s.id, baseUrl: s.baseUrl, apiUrl: '', iconUrl: s.iconUrl || '',
      typeSource: 'single', itemType: s.itemType, isNsfw: !!s.nsfw, version: meta.version,
      dateFormat: '', dateFormatLocale: '', pkgPath: `repo/yomihub/${s.asset}`,
    };
    const code = repoCode ? `const mangayomiSources = [${JSON.stringify(m)}];\n${repoCode}` : `const mangayomiSources = [${JSON.stringify(m)}];\n${common}\n${body}\n${s.itemType === 1 && !isShort ? cutter : ''}`;
    fs.writeFileSync(path.join(OUT, s.asset), code);
    entries.push({ ...m, hasCloudflare: false, sourceCodeUrl: `${base}/repo/yomihub/${s.asset}`, isManga: s.itemType === 0,
      isFullData: false, appMinVerReq: '0.5.0', additionalParams: isShort ? JSON.stringify({ shorts: true, short_video: true }) : '', sourceCodeLanguage: 1,
      notes: s.notes || '' });  // the note is shown as a banner on the source screen: keep it empty when there is nothing to say
  }
  const idxPath = path.join(root, 'repo', 'index.json');
  let idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
  const ours = new Set(entries.map(e => e.itemType + '|' + host(e.baseUrl)));
  const ids = new Set(entries.map(e => e.id));
  const dup = e => ours.has(e.itemType + '|' + host(e.baseUrl)) || converted.has(e.pkgPath);
  const dropped = idx.filter(e => !ids.has(e.id) && dup(e)).map(e => e.name);
  idx = idx.filter(e => !ids.has(e.id) && !dup(e));
  idx.push(...entries);
  fs.writeFileSync(idxPath, JSON.stringify(idx));
  return { added: entries.length, dropped, total: idx.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const BASE = 'https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main';
  console.log(JSON.stringify(buildYomihubSources(ROOT, BASE), null, 1));
}
