// Node runtime bundle for the test runner: one shared engine, per-source script modules loaded separately.
import { VBookEngine } from '../runtime/engine.js';
import { Element, Elements, domHook } from '../runtime/dom.js';
// 0.1.5: expose only the element methods the real vBook 1.1.57 has (probed on a Note 9), so run-tests --vbook fails where vBook would.
const VB_EL = 'attr text html outerHtml select tagName remove attributes'.split(' '), VB_ELS = 'size length first last get forEach map text html attr select remove isEmpty outerHtml'.split(' '), VB_DOC = 'select text html'.split(' ');
export function strictVBook() {
  const wrap = (o, doc) => {
    const list = Array.isArray(o) && Object.getPrototypeOf(o) === Elements.prototype;
    if (!list && !(o instanceof Element)) return o;
    const ok = doc ? VB_DOC : list ? VB_ELS : VB_EL;
    return new Proxy(o, { get(t, k) {
      if (typeof k === 'string' && !/^\d+$/.test(k) && k !== 'toString' && k !== 'constructor' && !ok.includes(k)) return undefined;
      const v = t[k]; if (typeof v !== 'function') return wrap(v);
      return (...a) => wrap(v.apply(t, a.map(f => typeof f === 'function' ? (x, ...r) => f(wrap(x), ...r) : f)));
    } });
  };
  domHook.wrap = d => wrap(d, true);
}
// 0.1.1: HTTP/2 request with a body (POST bootstrap of streamc.xyz embeds); GET retries use the runner's recorded h2 fetch
async function h2req(url, method, headers, body) {
  const http2 = await import(['node', 'http2'].join(':')); const u = new URL(url); // non-literal import: esbuild must not bundle node:http2
  return await new Promise((resolve, reject) => {
    const c = http2.connect(u.origin); const t = setTimeout(() => { try { c.destroy(); } catch (e) { } reject(new Error('h2 timeout')); }, 25000);
    c.on('error', e => { clearTimeout(t); reject(e); });
    const h = { ':method': method, ':path': u.pathname + u.search }; for (const [k, v] of Object.entries(headers || {})) h[k.toLowerCase()] = String(v);
    const q = c.request(h); let status = 0; const hs = {}; const chunks = [];
    q.on('response', x => { status = x[':status']; for (const [k, v] of Object.entries(x)) if (k[0] !== ':' && k !== 'content-length' && k !== 'content-encoding') hs[k] = String(v); });
    q.on('data', d => chunks.push(d));
    q.on('end', () => { clearTimeout(t); try { c.close(); } catch (e) { } const res = new Response(Buffer.concat(chunks), { status: status || 502, headers: hs }); Object.defineProperty(res, 'url', { value: url }); resolve(res); });
    q.on('error', e => { clearTimeout(t); reject(e); });
    if (body != null) q.end(typeof body === 'string' ? body : Buffer.from(body)); else q.end();
  });
}
export function makeEngineFor(META, SCRIPTS, opts = {}) {
  const store = {};
  return new VBookEngine({ meta: META, scripts: SCRIPTS, host: {
    name: 'Node',
    request: async (r) => {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), r.timeout || opts.timeout || 25000);
      try {
        let res = await fetch(r.url, { method: r.method, headers: r.headers, body: r.method === 'GET' ? undefined : r.body, redirect: 'follow', signal: ctl.signal });
        // 0.1.1: a Cloudflare 403 to HTTP/1.1 is retried over HTTP/2 (OkHttp in the APKs / vBook negotiates HTTP/2 by itself);
        // same URL and headers, no challenge solving. Only when the test runner provides the HTTP/2 fetch (globalThis.__kmnH2).
        if (res.status === 403 && (r.method || 'GET') === 'GET' && typeof globalThis.__kmnH2 === 'function' && /cloudflare/i.test(res.headers.get('server') || '')) {
          try { const r2 = await globalThis.__kmnH2(res.url || r.url, { headers: r.headers }); if (r2.status < 400) res = r2; } catch (e) { }
        } else if (res.status === 403 && r.method && r.method !== 'GET' && typeof globalThis.__kmnH2 === 'function' && /cloudflare/i.test(res.headers.get('server') || '')) {
          try { const r2 = await h2req(r.url, r.method, r.headers, r.body); if (r2.status < 400) res = r2; } catch (e) { }
        }
        const bytes = new Uint8Array(await res.arrayBuffer());
        const ct = res.headers.get('content-type') || '';
        let cs = (ct.match(/charset=([\w-]+)/i) || [])[1];
        let text = new TextDecoder('utf-8').decode(bytes);
        if (!cs) cs = (text.slice(0, 3000).match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1];
        if (cs && !/utf-?8/i.test(cs)) { try { text = new TextDecoder(cs.toLowerCase()).decode(bytes); } catch (e) { } }
        const headers = {}; res.headers.forEach((v, k) => { headers[k] = k in headers ? headers[k] + ', ' + v : v; });
        return { status: res.status, url: res.url, headers, text, bytes };
      } finally { clearTimeout(t); }
    },
    storageGet: k => (k in store ? store[k] : null),
    storageSet: (k, v) => { if (v == null) delete store[k]; else store[k] = v; },
    config: k => (opts.config || {})[k] ?? null,
    log: m => opts.log && opts.log(m),
  } });
}
