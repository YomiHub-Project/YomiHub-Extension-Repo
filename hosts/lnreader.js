// LNReader / IReader plugin entry (CommonJS output, `exports.default` = plugin instance).
import { create, META } from './entry.js';
import { buildFilterSchema, normalizeFilters, isDefaultFilters } from '../runtime/engine.js';

const { fetchApi } = require('@libs/fetch');
let storageMod = null;
try { storageMod = require('@libs/storage'); } catch (e) { storageMod = null; }
const mem = {};
const storage = storageMod && storageMod.storage ? storageMod.storage : { get: k => mem[k], set: (k, v) => { mem[k] = v; }, delete: k => { delete mem[k]; } };

class VBookLNPlugin {
  constructor() {
    this.id = META.lnId;
    this.name = META.name;
    this.icon = META.lnIcon;
    this.site = META.source;
    this.version = META.lnVersion;
    // 0.1.4: nhiều máy chủ bìa chỉ trả ảnh khi có Referer của trang (Truyện Full trả 403)
    this.imageRequestInit = { headers: { Referer: META.source.replace(/\/+$/, '') + '/' } };
    this.filters = {};
    for (const def of buildFilterSchema(META, META.tabs, META.genres)) {
      if (def.type === 'text') {
        this.filters[def.id] = { value: '', label: def.title + ' (Tên / Tác giả / Từ khóa)', type: 'Text' };
      } else if (def.type === 'multi-select') {
        this.filters[def.id] = { value: [], label: def.title, options: def.options, type: 'Checkbox' };
      } else {
        this.filters[def.id] = { value: def.defaultValue || '', label: def.title, options: def.options, type: 'Picker' };
      }
    }
    this.webStorageUtilized = false;
    // 0.0.6: flexible domain switching + the source's own options (API server, region…)
    const cfg = META.config || {}, doms = ((cfg.DOMAIN || {}).values || []).filter(d => d !== META.source);
    this.pluginSettings = { DOMAIN_CUSTOM: { value: '', label: 'Tên miền (để trống = ' + META.source + ')' + (doms.length ? ' — khác: ' + doms.slice(0, 4).join(', ') : '') } };
    Object.keys(cfg).forEach(k => { if (k !== 'DOMAIN') this.pluginSettings[k] = { value: String((cfg[k] || {}).default == null ? '' : cfg[k].default), label: (cfg[k] || {}).title || k }; });
    this.engine = create({
      name: 'LNReader',
      request: async (r) => {
        const init = { method: r.method, headers: r.headers };
        if (r.body != null && r.method !== 'GET') init.body = r.body;
        const res = await fetchApi(r.url, init);
        const headers = {};
        try { res.headers.forEach((v, k) => { headers[k] = k in headers ? headers[k] + ', ' + v : v; }); } catch (e) { }
        // 0.1.2: GBK/GB2312/GB18030 pages → bytes as Latin-1 so runtime/vbook.js rebuilds the GBK text
        // (React Native's text() decodes as UTF-8 and destroys GBK bytes: po18sm, Biquge sites).
        let text = null;
        const ct = String(headers['content-type'] || headers['Content-Type'] || '');
        if (/charset=\s*"?(gbk|gb2312|gb18030)/i.test(ct) && typeof res.arrayBuffer === 'function') {
          try { const u8 = new Uint8Array(await res.arrayBuffer()); let t = ''; for (let i = 0; i < u8.length; i += 8192) t += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); text = t; } catch (e) { text = null; }
        }
        if (text == null) text = await res.text();
        return { status: res.status, url: res.url || r.url, headers, text };
      },
      storageGet: k => { const v = storage.get('vb_' + k); return v == null ? null : String(v); },
      storageSet: (k, v) => { if (v == null) storage.delete && storage.delete('vb_' + k); else storage.set('vb_' + k, String(v)); },
      // 0.0.6: plugin settings (LNReader stores them in the plugin storage under their key)
      config: k => { const key = k === 'DOMAIN' ? 'DOMAIN_CUSTOM' : k; let v = null; try { v = storage.get(key); } catch (e) { } v = v == null ? '' : String(v).trim(); return v === '' ? null : v; },
      log: m => console.log(m),
    });
  }
  async popularNovels(pageNo, options) {
    if (options && options.filters) {
      const parsed = normalizeFilters(options.filters);
      if (!isDefaultFilters(parsed)) {
        const rf = await this.engine.search('', pageNo, parsed);
        return rf.items.map(i => ({ name: i.name, path: i.link, cover: i.cover }));
      }
    }
    const r = options && options.showLatestNovels ? await this.engine.latest(pageNo) : await this.engine.popular(pageNo);
    return r.items.map(i => ({ name: i.name, path: i.link, cover: i.cover }));
  }
  async searchNovels(searchTerm, pageNo) {
    const r = await this.engine.search(searchTerm, pageNo);
    return r.items.map(i => ({ name: i.name, path: i.link, cover: i.cover }));
  }
  async parseNovel(novelPath) {
    const d = await this.engine.detail(novelPath);
    const ch = await this.engine.chapters(novelPath);
    return {
      path: novelPath, name: d.name || 'Untitled', cover: d.cover, summary: d.description, author: d.author,
      status: d.ongoing ? 'Ongoing' : 'Completed', genres: d.genres.join(','),
      chapters: ch.map((c, i) => ({ name: c.name, path: c.url, chapterNumber: i + 1 })),
    };
  }
  async parseChapter(chapterPath) { return (await this.engine.content(chapterPath)).html; }
  resolveUrl(path, isNovel) { return /^https?:/i.test(path) ? path : META.source.replace(/\/+$/, '') + '/' + String(path).replace(/^\/+/, ''); }
}

export default new VBookLNPlugin();
