import { fileURLToPath } from 'node:url';
// Runs built plugin files inside simulated host runtimes (Node vm):
//   - Mangayomi/YomiHub: MProvider, Client, SharedPreferences globals, `new DefaultExtension()`
//   - LNReader/IReader: CommonJS loader with @libs/fetch + @libs/storage
// Usage: node tools/test/host-sim.mjs <id> [query] [--json out.json]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { Document } from './dart-dom.mjs';
// 0.1.2: like Mangayomi (Dart), decode pages that declare a GBK/GB2312/GB18030 charset as Latin-1 so runtime/vbook.js
// can rebuild the GBK text (undici's text() is UTF-8 only and destroys the bytes — po18sm, Biquge sites).
async function __body(r) { const ct = String(r.headers.get('content-type') || ''); if (/^(?:image|video|audio)\/|octet-stream/i.test(ct) && !/mpegurl/i.test(ct)) return Buffer.from(await r.arrayBuffer()).toString('latin1'); if (/charset=\s*"?(gbk|gb2312|gb18030)/i.test(ct)) return Buffer.from(await r.arrayBuffer()).toString('latin1'); return r.text(); }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

async function httpFetch(url, init = {}) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
  try { return await fetch(url, { ...init, redirect: 'follow', signal: ctl.signal }); } finally { clearTimeout(t); }
}

// app: 'yomi' = YomiHub, 'mangayomi', 'tv' = YomiHub on a Samsung TV (a Worker); none = as before. file: another built file, e.g. repo/yomihub/hotphim.js
export function loadMangayomi(id, { app = '', file = 'repo/mangayomi/' + id + '.js', source = {} } = {}) {
  const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const prefs = {};
  const ctx = {
    console, setTimeout, clearTimeout, URL, URLSearchParams, TextDecoder, TextEncoder, escape, unescape, atob, btoa, Document,
    MProvider: class { get source() { return source; } },
    ...(app === 'mangayomi' ? { createHlsProxyUrl: () => { } } : {}), ...(app ? { evaluateJavascriptViaWebview: async () => '' } : {}), ...(app === 'tv' ? { importScripts() { } } : {}),
    Client: class {
      async get(url, headers) { const r = await httpFetch(url, { headers }); return { statusCode: r.status, body: await __body(r), headers: Object.fromEntries(r.headers), request: { url: r.url } }; }
      async post(url, headers, body) { const r = await httpFetch(url, { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) }); return { statusCode: r.status, body: await __body(r), headers: Object.fromEntries(r.headers), request: { url: r.url } }; }
    },
    SharedPreferences: class { get(k) { return prefs[k]; } getString(k, d) { return k in prefs ? prefs[k] : d; } setString(k, v) { prefs[k] = v; } },
  };
  vm.createContext(ctx);
  vm.runInContext(code + '\n;globalThis.__ext = new DefaultExtension();', ctx, { filename: id + '.mangayomi.js' });
  return ctx.__ext;
}

export function loadLNReader(id) {
  const file = path.join(ROOT, 'repo/lnreader', id + '.js');
  if (!fs.existsSync(file)) return null;
  const code = fs.readFileSync(file, 'utf8');
  const store = {};
  const libs = {
    '@libs/fetch': { fetchApi: (u, i) => httpFetch(u, i) },
    '@libs/storage': { storage: { get: k => store[k], set: (k, v) => { store[k] = v; }, delete: k => { delete store[k]; } } },
  };
  // Same wrapper as LNReader's src/plugins/pluginManager.ts initPlugin(): the plugin is whatever ends up in the
  // ORIGINAL exports object's `default` (a bundle that only reassigns module.exports is seen as broken by the app).
  const fn = new Function('require', 'module', 'const exports = module.exports = {};\n' + code + ';\nreturn exports.default');
  const plugin = fn(n => { if (libs[n]) return libs[n]; throw new Error('module not provided by LNReader: ' + n); }, {});
  if (!plugin) throw new Error('LNReader would reject this plugin: exports.default is undefined');
  return plugin;
}

// quick CLI
if (process.argv[1] && process.argv[1].endsWith('host-sim.mjs')) {
  const id = process.argv[2]; const q = process.argv[3] || '';
  const mg = loadMangayomi(id);
  const out = {};
  const pop = await mg.getPopular(1); out.popular = { n: pop.list.length, first: pop.list[0], hasNext: pop.hasNextPage };
  const pop2 = await mg.getPopular(2); out.popular2 = pop2.list.length;
  if (q) { const s = await mg.search(q, 1, []); out.search = s.list.length; }
  const first = pop.list[0];
  if (first) {
    const d = await mg.getDetail(first.link); out.detail = { name: d.name, author: d.author, genres: d.genre, chapters: (d.chapters || d.episodes || []).length, status: d.status, img: d.imageUrl };
    const ch = (d.chapters || d.episodes || []).slice(-1)[0];
    if (ch) out.content = (await mg.getHtmlContent('', ch.url)).slice(0, 120);
  }
  const ln = loadLNReader(id);
  if (ln) {
    const p = await ln.popularNovels(1, { showLatestNovels: false, filters: {} });
    const n = p[0] && await ln.parseNovel(p[0].path);
    out.lnreader = { popular: p.length, novel: n && n.name, chapters: n && n.chapters.length, chapter: n && n.chapters[0] && (await ln.parseChapter(n.chapters[0].path)).slice(0, 80) };
  }
  console.log(JSON.stringify(out, null, 1));
}
