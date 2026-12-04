// 0.1.1: smoke test for the hand-written YomiHub sources (repo/yomihub/*.js) - not covered by run-tests.
// node --import ./tools/test/dnspre.mjs tools/test/yhtest.mjs [asset...]   (0.1.1: moved from _work/v011, called by build_all.ps1)
import fs from 'node:fs'; import vm from 'node:vm';
import { parseDocument } from 'htmlparser2'; import { selectAll, selectOne } from 'css-select';
import * as DU from 'domutils'; import render from 'dom-serializer';
const UA = 'Mozilla/5.0 (Linux; Android 10; SM-N960N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36';
class El { constructor(n, base) { this.n = n; this.base = base; }
  select(c) { try { return selectAll(c, this.n).map(x => new El(x, this.base)); } catch (e) { return []; } }
  selectFirst(c) { try { const x = selectOne(c, this.n); return x ? new El(x, this.base) : null; } catch (e) { return null; } }
  get text() { return DU.textContent(this.n).replace(/\s+/g, ' ').trim(); }
  attr(k) { return (this.n.attribs || {})[k] || ''; }
  get getHref() { const h = this.attr('href'); try { return h ? new URL(h, this.base).href : ''; } catch (e) { return h; } }
  get outerHtml() { return render(this.n); } get innerHtml() { return render(this.n.children || []); }
  get children() { return (this.n.children || []).filter(x => x.type === 'tag').map(x => new El(x, this.base)); } }
class Document extends El { constructor(html, base) { super(parseDocument(html || ''), base || globalThis.__lastUrl || ''); } }
function clean(h) { const o = {}; for (const [k, v] of Object.entries(h || {})) { if (v == null || /^(host|connection|content-length|accept-encoding)$/i.test(k)) continue; o[k] = String(v); } return o; }
async function hf(url, init) { globalThis.__lastUrl = url; init = { ...init, headers: clean(init.headers) }; const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
  try { const r = await fetch(url, { ...init, redirect: 'follow', signal: c.signal }); const body = await r.text(); return { statusCode: r.status, body, headers: Object.fromEntries(r.headers), request: { url: r.url } }; } catch (e) { if (process.env.YHDBG) console.error('FETCH', url, e.message, e.cause && (e.cause.code || e.cause.message)); throw e; } finally { clearTimeout(t); } }
function load(file, src) { const code = fs.readFileSync('repo/yomihub/' + file, 'utf8'); const prefs = {};
  const ctx = { console: { log() { }, warn() { }, error() { } }, setTimeout, clearTimeout, URL, URLSearchParams, TextDecoder, TextEncoder, Document, JSON, Math, Date, encodeURIComponent, decodeURIComponent, escape, unescape, atob, btoa,
    MProvider: class { get source() { return { ...src, apiUrl: '', id: src.id }; } },
    Client: class { constructor() { } async get(u, h) { return hf(u, { headers: { 'User-Agent': UA, ...(h || {}) } }); }
      async post(u, h, b) { return hf(u, { method: 'POST', headers: { 'User-Agent': UA, ...(h || {}) }, body: typeof b === 'string' ? b : JSON.stringify(b) }); } },
    SharedPreferences: class { get(k) { return prefs[k]; } getString(k, d) { return k in prefs ? prefs[k] : d; } setString(k, v) { prefs[k] = v; } } };
  vm.createContext(ctx); vm.runInContext(code + '\n;globalThis.__ext = new DefaultExtension();', ctx, { filename: file }); return ctx.__ext; }
const meta = JSON.parse(fs.readFileSync('sources-yomihub/meta.json', 'utf8'));
const only = process.argv.slice(2); const out = [];
for (const s of meta.sources) { if (only.length && !only.includes(s.asset.replace('.js', ''))) continue;
  const r = { id: s.id, asset: s.asset, name: s.name }; const t0 = Date.now();
  try { const ext = load(s.asset, s);
    const p = await Promise.race([ext.getPopular(1), new Promise((_, j) => setTimeout(() => j(new Error('timeout 60s')), 60000))]);
    r.popular = p.list.length; const f = p.list[0];
    if (f) { const d = await ext.getDetail(f.link); const eps = d.episodes || d.chapters || []; r.detail = (d.name || f.name || '').slice(0, 40); r.eps = eps.length;
      if (eps.length && s.itemType === 1 && ext.getVideoList) { const v = await ext.getVideoList(eps[eps.length - 1].url); r.videos = v.length; r.v0 = v[0] && String(v[0].url || v[0].originalUrl).slice(0, 90); }
      if (eps.length && s.itemType === 0 && ext.getPageList) { const pg = await ext.getPageList(eps[eps.length - 1].url); r.pages = pg.length; }
      if (eps.length && s.itemType === 2 && ext.getHtmlContent) { const c = await ext.getHtmlContent(f.name, eps[eps.length - 1].url); r.content = String(c).length; } }
  } catch (e) { r.err = String(e && e.message || e).slice(0, 160); }
  r.ok = !r.err && r.popular > 0 && (r.eps > 0) && ((s.itemType === 1 ? r.videos > 0 : s.itemType === 0 ? r.pages > 0 : r.content > 50));
  r.ms = Date.now() - t0; out.push(r); console.log(JSON.stringify(r)); }
fs.writeFileSync('data/yomihub-test-results.json', JSON.stringify(out, null, 1)); console.log('PASS', out.filter(x => x.ok).length, '/', out.length);
