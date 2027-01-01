
// ---- Mangayomi / YomiHub host adapter (appended after the bundled engine) ----
class DefaultExtension extends MProvider {
  constructor() { super(); this.client = new Client(); this.prefs = new SharedPreferences(); }
  get supportsLatest() { return true; }
  getHeaders(url) { return this.__imgHeaders(url); }
  __origin(u) { const m = /^https?:\/\/[^/?#]+/i.exec(String(u || '')); return m ? m[0] : ''; }
  __base() { const g = k => { let d = ''; try { d = this.prefs.get(k); } catch (e) { } d = typeof d === 'string' ? d.trim() : ''; return /^https?:\/\//i.test(d) ? d : ''; }; return (g('DOMAIN_CUSTOM') || g('DOMAIN') || __VB.META.source).replace(/\/+$/, ''); }
  // Image CDNs (truyenvua, hinhtruyen…) answer 403 unless Referer is the site itself: use the page's own origin.
  // 0.1.1: getHeaders() is also called with the image/cover URL itself (CDN host) -> a CDN origin is not a valid Referer
  // (truyengg i.hinhgg.com 403/503, mimimoe cdn.mimihentai.com): use the site (base / the source's own domains) instead.
  // uploads.mangadex.org refuses browser User-Agents ("Bot challenge not passed") but serves app clients.
  __imgHeaders(pageUrl) {
    const acc = 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8';
    if (/^https?:\/\/uploads\.mangadex\.org\//i.test(String(pageUrl || ''))) return { Referer: 'https://mangadex.org/', 'User-Agent': 'YomiHub-Extension-Repo/0.1.1', Accept: acc };
    const o = this.__origin(pageUrl), b = this.__base();
    let site = !o || o === b;
    if (!site) { try { const vals = (((__VB.META.config || {}).DOMAIN || {}).values || []).map(v => this.__origin(v).replace(/^https?:\/\/(www\.)?/, '')); site = vals.indexOf(o.replace(/^https?:\/\/(www\.)?/, '')) >= 0 || o.replace(/^https?:\/\/(www\.)?/, '') === b.replace(/^https?:\/\/(www\.)?/, ''); } catch (e) { } }
    return { Referer: (site ? (o || b) : b) + '/', 'User-Agent': __VB.UA, Accept: acc };
  }
  __eng() {
    if (this.__e) return this.__e;
    const self = this, seen = {}, late = {}; // see __keep()
    this.__e = __VB.create({
      name: 'Mangayomi',
      request: async (r) => {
        let res, c = self.client;
        // 0.1.6.2: a script may ask for a shorter limit (whole seconds here)
        if (r.timeout > 0) { const s = Math.ceil(r.timeout / 1000); self.__quick = self.__quick || {}; c = self.__quick[s] = self.__quick[s] || new Client({ timeout: s }); }
        if (r.method === 'POST') res = await c.post(r.url, r.headers, r.body == null ? '' : r.body);
        else res = await c.get(r.url, r.headers);
        return { status: res.statusCode, url: (res.request && res.request.url) || r.url, headers: res.headers || {}, text: res.body };
      },
      storageGet: k => { if (k in late) return late[k] || null; try { const v = self.prefs.getString('vb_' + k, ''); if (v === '' || v == null) { seen[k] = 1; return null; } return v; } catch (e) { return null; } },
      storageSet: (k, v) => { v = v == null ? '' : String(v); if (seen[k] && typeof setTimeout === 'function') { late[k] = v; return; } try { self.prefs.setString('vb_' + k, v); } catch (e) { } },
      config: k => { try { const v = self.prefs.get(k); return v == null || v === '' ? null : String(v); } catch (e) { return null; } },
      log: m => console.log(m),
      webEval: typeof evaluateJavascriptViaWebview === 'function' ? (page, js, secs) => evaluateJavascriptViaWebview(page, {}, ['(function(done){' + js + '\n})(function(t){window.flutter_inappwebview.callHandler("setResponse",String(t))});'], secs || 30) : null,
    });
    this.__keep(this.__e, seen, late);
    return this.__e;
  }
  // 0.1.7: YomiHub and Mangayomi store an empty value when a key that does not exist is read, without waiting for it. A value written right
  // after that became a second record behind the empty one and was never read again. It is written once the empty record is there.
  __keep(eng, seen, late) {
    const write = async () => {
      if (!Object.keys(late).length) return;
      await new Promise(r => setTimeout(r, 60));
      for (const k of Object.keys(late)) { try { this.prefs.setString('vb_' + k, late[k]); } catch (e) { } delete late[k]; delete seen[k]; }
    };
    for (const m of ['popular', 'latest', 'browse', 'search', 'detail', 'chapters', 'pages', 'content', 'videos']) {
      const f = eng[m]; if (typeof f !== 'function') continue;
      eng[m] = async (...a) => { try { return await f.apply(eng, a); } finally { await write(); } };
    }
  }
  __list(r) { return { list: r.items.map(i => ({ name: i.name, imageUrl: i.cover, link: i.link })), hasNextPage: r.hasNext }; }
  async getPopular(page) { return this.__list(await this.__eng().popular(page)); }
  async getLatestUpdates(page) { return this.__list(await this.__eng().latest(page)); }
  async search(query, page, filters) {
    const parsed = this.__parseFilters(filters);
    return this.__list(await this.__eng().search(query, page, parsed));
  }
  __parseFilters(filters) {
    if (!filters) return {};
    if (typeof filters === 'string') { try { filters = JSON.parse(filters); } catch (e) { return {}; } }
    if (!Array.isArray(filters)) return filters;
    const out = { sort: '', sortAscending: false, status: '', category: '', content_rating: '', country: '', year: '', search_by: '', rating: '', translation: '', genres: [], feed: '' };
    const sortKeys = ['', 'latest', 'popular', 'views', 'rating', 'az'];
    for (const f of filters) {
      if (!f || typeof f !== 'object') continue;
      const key = f.type || '';
      if (f.type_name === 'SortFilter') {
        const idx = f.state && typeof f.state === 'object' ? (f.state.index | 0) : (f.state | 0);
        const opt = Array.isArray(f.values) ? f.values[idx] : null;
        out.sort = opt && opt.value != null ? String(opt.value) : (sortKeys[idx] || '');
        out.sortAscending = !!(f.state && f.state.ascending);
      } else if (f.type_name === 'SelectFilter') {
        const opt = Array.isArray(f.values) ? f.values[f.state | 0] : null;
        if (key in out) out[key] = opt && opt.value != null ? String(opt.value) : '';
      } else if (f.type_name === 'TextFilter') {
        if (key in out) out[key] = String(f.state || '').trim();
      } else if (f.type_name === 'GroupFilter' && Array.isArray(f.state)) {
        const sel = f.state.filter(c => c && c.state === true).map(c => String(c.value || c.name || '').trim()).filter(Boolean);
        if (key === 'genres') out.genres = sel;
      }
    }
    return out;
  }
  // 0.1.7.1: YomiHub's WebView button opens the saved address of the film or episode. Where that address is a stream or a directory entry, the
  // site's own page is saved instead, with the source's address kept behind "#yh=". Only YomiHub: it matches saved films and episodes by name
  // when an address changes, so the watch history stays. Addresses saved by older versions still work.
  __inYomi() { return typeof createHlsProxyUrl !== 'function' && typeof evaluateJavascriptViaWebview === 'function'; }
  __paged(url, page) { return page && page !== url && /^https?:/i.test(page) && this.__inYomi() ? page.replace(/#.*$/, '') + '#yh=' + encodeURIComponent(url) : url; }
  __own(url) { const m = /#yh=([^#]+)/.exec(String(url || '')); if (!m) return url; try { return decodeURIComponent(m[1]); } catch (e) { return url; } }
  async getDetail(url) {
    url = this.__own(url);
    const e = this.__eng();
    const d = await e.detail(url);
    const ch = (await e.chapters(url)).map(c => ({ name: c.name, url: this.__paged(c.url, c.web) })).reverse();
    const out = { name: d.name, imageUrl: d.cover, description: d.description, author: d.author, status: d.ongoing ? 0 : 1, genre: d.genres, link: this.__paged(d.url || url, d.web) };
    if (__VB.META.itemType === 1) out.episodes = ch; else out.chapters = ch;
    return out;
  }
  async getPageList(url) {
    const h = this.__imgHeaders(this.__eng().decanon(url));
    const pages = await this.__eng().pages(url);
    const plain = await this.__plainReader();
    return pages.map(p => ({ url: plain && !/\.gif/i.test(p) && !/^data:/i.test(p) ? p + (p.indexOf('#') < 0 ? '#' : '&') + '.gif' : p, headers: h }));
  }
  // 0.1.5: Mangayomi 0.9.96/0.9.97 draws paged-reader images with the NDK AImageDecoder, which only exists from Android 11
  // on: on Android 10 and older every page of every source says "This image couldn't be loaded". Addresses containing
  // ".gif" take the app's ordinary image widget instead, so "#.gif" is added there (a fragment is never sent to the
  // site). That widget has no pinch zoom, hence only on the devices that need it. YomiHub has its own fix and does not
  // offer createHlsProxyUrl, which is how the two apps are told apart. READER_FIX: auto | on | off.
  async __plainReader() {
    if (__VB.META.itemType !== 0) return false;
    let mode = ''; try { mode = String(this.prefs.get('READER_FIX') || ''); } catch (e) { }
    if (mode === 'on') return true;
    if (mode === 'off' || typeof createHlsProxyUrl !== 'function' || typeof evaluateJavascriptViaWebview !== 'function') return false;
    let v = ''; try { v = String(this.prefs.getString('vb_android', '') || ''); } catch (e) { }
    if (!v || v === 'x1') {
      let ua = ''; try { ua = String(await evaluateJavascriptViaWebview('about:blank', {}, ['window.flutter_inappwebview.callHandler("setResponse",navigator.userAgent);'], 8) || ''); } catch (e) { }
      // "Android 10; K" is the frozen value of reduced user agents, not a real version
      const m = /Android (\d+)[^;)]*; (?!K\))/.exec(ua);
      v = m ? m[1] : ua ? '99' : v ? 'x2' : 'x1'; // no answer twice: stop asking
      try { this.prefs.setString('vb_android', v); } catch (e) { }
    }
    return +v > 0 && +v <= 10;
  }
  async getVideoList(url) {
    // Resume A Video: Mangayomi / YomiHub save the playback position per episode themselves and seek to it on
    // open ("Resume video position"). The engine keeps episode URLs stable (default domain), so it survives refreshes
    // and domain switches; nothing has to be added to the stream URL.
    // 0.1.6.2: YomiHub 0.5+ opens "yhweb:" addresses (the site's own player page) on its watch screen.
    // Mangayomi cannot, and is the one that offers createHlsProxyUrl.
    url = this.__own(url);
    const web = !!__VB.META.webPlayer && typeof createHlsProxyUrl !== 'function' && typeof evaluateJavascriptViaWebview === 'function';
    const list = await this.__eng().videos(web ? url + '#web' : url);
    // 0.1.2: media_kit/libmpv cannot open data: URI playlists (YomiHub log 07/12: "Cannot open file
    // …/files/data:application/x-mpegURL;base64,…") → play the HTTPS playlist the source handed over in `original`;
    // a data: stream without one is dropped when another server has a normal URL.
    const playable = list.map(v => ((/^data:/i.test(v.url) && v.original) ? Object.assign({}, v, { url: v.original }) : v));
    const normal = playable.filter(v => !/^data:/i.test(v.url));
    return (normal.length ? normal : playable).map(v => ({ url: v.url, originalUrl: vbSaveHint(v), quality: v.quality, headers: v.headers, subtitles: (v.subtitles || []).map(vbSubText), audios: v.audios || [] }));
  }
  async getHtmlContent(name, url) { const c = await this.__eng().content(url); return c.html; }
  async cleanHtmlContent(html) { return html; }
  getFilterList() {
    const m = __VB.META;
    const sel = (type, name, opts) => ({
      type_name: 'SelectFilter', type, name, state: 0,
      values: opts.map(o => ({ type_name: 'SelectOption', name: o[0], value: o[1] })),
    });
    const out = [];
    if (m.itemType === 1 && (m.short || m.shorts)) {
      out.push(sel('feed', 'Chế độ xem', [['Shorts (Video ngắn)', 'shorts'], ['Mặc định', '']]));
    }
    out.push({
      type_name: 'SortFilter',
      type: 'sort',
      name: 'Sắp Xếp',
      state: { type_name: 'SortState', index: 0, ascending: false },
      values: [
        ['Mặc định', ''], ['Mới cập nhật', 'latest'], ['Phổ biến nhất', 'popular'],
        ['Xem nhiều nhất', 'views'], ['Đánh giá cao', 'rating'], ['Tên A-Z', 'az'],
      ].map(o => ({ type_name: 'SelectOption', name: o[0], value: o[1] })),
    });
    out.push(sel('status', 'Tình Trạng', [['Tất Cả', ''], ['Đang Tiến Hành', 'ongoing'], ['Tạm Ngưng', 'hiatus'], ['Hoàn Thành', 'completed']]));
    const catOpts = [['Tất Cả', '']];
    if (Array.isArray(m.tabs) && m.tabs.length) {
      m.tabs.forEach(t => { const n = String(t.title || t.name || ''); if (n) catOpts.push([n, n]); });
    } else {
      catOpts.push(['Phổ biến', 'popular'], ['Mới cập nhật', 'latest'], ['Hoàn thành', 'completed']);
    }
    out.push(sel('category', 'Danh Mục', catOpts));
    out.push(sel('content_rating', 'Phân Loại Nội Dung', [['Tất Cả', ''], ['An toàn (SFW)', 'sfw'], ['18+ (NSFW)', 'nsfw']]));
    out.push(sel('country', 'Quốc Gia Phát Hành', [['Tất Cả', ''], ['Việt Nam', 'vn'], ['Trung Quốc', 'cn'], ['Nhật Bản', 'jp'], ['Hàn Quốc', 'kr'], ['Âu Mỹ', 'us'], ['Khác', 'other']]));
    const years = [['Tất Cả', '']];
    for (let y = Math.max(new Date().getFullYear(), 2027); y >= 2020; y--) years.push([String(y), String(y)]);
    out.push(sel('year', 'Năm Phát Hành', years.concat([['Trước 2020', 'before_2020']])));
    out.push({ type_name: 'TextFilter', type: 'search_by', name: 'Tìm Theo (Tên / Tác giả / Từ khóa)', state: '' });
    out.push(sel('rating', 'Đánh Giá', [['Tất Cả', ''], ['Từ 9+ sao', '9'], ['Từ 8+ sao', '8'], ['Từ 7+ sao', '7'], ['Từ 5+ sao', '5']]));
    out.push(sel('translation', 'Bản Dịch', [['Tất Cả', ''], ['Vietsub / Dịch', 'sub'], ['Thuyết minh / Lồng tiếng', 'dub'], ['Convert', 'convert'], ['Raw / Gốc', 'raw']]));
    if (Array.isArray(m.genres) && m.genres.length) out.push({
      type_name: 'GroupFilter',
      type: 'genres',
      name: 'Thể Loại',
      state: m.genres.map(g => ({ type_name: 'CheckBox', type: 'genres', name: g.title, value: g.input, state: false })),
    });
    return out;
  }
  getSourcePreferences() {
    const m = __VB.META, c = (m.config || {}).DOMAIN;
    const prefs = [];
    if (c && Array.isArray(c.values) && c.values.length > 1) {
      prefs.push({ key: 'DOMAIN', listPreference: { title: 'Tên miền / Domain', summary: '%s', valueIndex: 0, entries: c.values, entryValues: c.values } });
    } else {
      prefs.push({ key: 'DOMAIN', editTextPreference: { title: 'Tên miền / Domain', summary: m.source, value: m.source, dialogTitle: 'Domain', dialogMessage: 'Đổi khi trang đổi tên miền (VD: https://example.com)' } });
    }
    // 0.0.6: any new domain the site moves to, without waiting for an extension update (empty = use the list above)
    prefs.push({ key: 'DOMAIN_CUSTOM', editTextPreference: { title: 'Tên miền tuỳ chỉnh / Custom domain', summary: 'Để trống = dùng tên miền đã chọn ở trên', value: '', dialogTitle: 'Custom domain', dialogMessage: 'Nhập tên miền mới khi trang đổi tên miền (VD: https://example.com). Để trống để dùng danh sách.' } });
    // 0.0.4: every other plugin.json config entry becomes an editable setting (e.g. TikTok/Douyin API server, region)
    Object.keys(m.config || {}).forEach(k => {
      if (k === 'DOMAIN' || k === 'DOMAIN_CUSTOM') return; const o = m.config[k] || {};
      prefs.push({ key: k, editTextPreference: { title: o.title || k, summary: o.subtitle || '', value: String(o.default == null ? '' : o.default), dialogTitle: o.title || k, dialogMessage: o.subtitle || '' } });
    });
    if (m.itemType === 0) prefs.push({ key: 'READER_FIX', listPreference: { title: 'Sửa lỗi không hiện ảnh (Android 10 trở xuống)', summary: '%s', valueIndex: 0, entries: ['Tự động', 'Luôn bật (không phóng to được ở chế độ lật trang)', 'Tắt'], entryValues: ['auto', 'on', 'off'] } });
    return prefs;
  }
}

// 0.1.6.1: the download button only accepts a link that ends in .m3u8 or .mp4 and looks at originalUrl for it, which the player
// does not use. A playlist with a token after its name, or without a name, is marked here so that it can be saved.
function vbSaveHint(v) {
  return /mpegurl/i.test(v.mimeType || '') && !/\.m3u8$/i.test(v.url) ? v.url.replace(/#.*$/, '') + '#.m3u8' : v.url;
}

// 0.1.6.1: this player takes a subtitle as a link or as its text, not as a data: link
function vbSubText(t) {
  const m = /^data:text\/vtt;base64,(.*)$/.exec(t.file || '');
  if (!m) return t;
  const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', b = [];
  for (let i = 0; i + 3 < m[1].length; i += 4) {
    const v = [0, 1, 2, 3].map(k => c.indexOf(m[1][i + k])), n = (v[0] << 18) | (v[1] << 12) | (Math.max(v[2], 0) << 6) | Math.max(v[3], 0);
    b.push(n >> 16 & 255); if (v[2] >= 0) b.push(n >> 8 & 255); if (v[3] >= 0) b.push(n & 255);
  }
  return { file: decodeURIComponent(b.map(x => '%' + (x < 16 ? '0' : '') + x.toString(16)).join('')), label: t.label };
}
