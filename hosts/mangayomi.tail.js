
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
    // Mangayomi cannot, and is the one that offers createHlsProxyUrl: there the film is taken out of the page (0.1.8, __webStream).
    const page = /#yh=/.test(String(url)) ? String(url).replace(/#.*$/, '') : '';
    url = this.__own(url);
    const own = typeof createHlsProxyUrl === 'function', web = !!__VB.META.webPlayer && typeof evaluateJavascriptViaWebview === 'function' && !(own && this.__webMode() === 'off');
    let all = await this.__eng().videos(web ? url + '#web' : url, page);
    if (own) all = await this.__webStream(all);
    const list = await this.__streams(all);
    // 0.1.2: media_kit/libmpv cannot open data: URI playlists (YomiHub log 07/12: "Cannot open file
    // …/files/data:application/x-mpegURL;base64,…") → play the HTTPS playlist the source handed over in `original`;
    // a data: stream without one is dropped when another server has a normal URL.
    const playable = list.map(v => ((/^data:/i.test(v.url) && v.original) ? Object.assign({}, v, { url: v.original }) : v));
    const normal = playable.filter(v => v.made || !/^data:/i.test(v.url));
    return (normal.length ? normal : playable).map(v => ({ url: v.url, originalUrl: v.saveAs || vbSaveHint(v), quality: v.quality, headers: v.headers, subtitles: (v.subtitles || []).map(vbSubText), audios: v.audios || [] }));
  }
  __webMode() { try { return String(this.prefs.get('WEB_SERVER') || 'on'); } catch (e) { return 'on'; } }
  // 0.1.8 (owner): the site's web player as a server of Mangayomi, which the app plays and downloads like the others. It has no screen for a page,
  // so the page is opened unseen and the playlist or file that its player asks for becomes the stream. The app wants the whole list at once:
  // a film that has other servers waits at most 12 seconds more. Nothing is decrypted; a page with a protected stream gives no server.
  async __webStream(all) {
    const list = all.filter(v => !/^yhweb:/.test(v.url)), web = all.find(v => /^yhweb:/.test(v.url) && !/tìm phim/.test(v.quality));
    // a clip feed opens clip after clip: no waiting for a second copy of the same clip
    if (!web || (list.length && (this.__webMode() === 'auto' || __VB.META.short))) return list;
    let f = null;
    try { f = await this.__sniff(web.url.slice(6).replace(/#.*$/, ''), web.headers, list.length ? 12 : 25); } catch (e) { console.log('web player: ' + e.message); }
    return this.__some(f ? list.concat(Object.assign({}, web, { url: f.url, headers: f.headers })) : list);
  }
  __some(list) { if (!list.length) throw new Error('Không tìm thấy luồng phim trong trang của tập này. Bấm nút WebView để xem trên trang.'); return list; }
  async __sniff(site, headers, secs) {
    const ua = (headers && headers['User-Agent']) || '', root = u => (/^https?:\/\/[^\/?#]+/i.exec(u) || [''])[0];
    const named = vbNamed(site); if (named) return { url: named, headers: { Referer: root(site) + '/', 'User-Agent': ua } };
    const end = Date.now() + secs * 1000, todo = [{ url: site, from: (headers && headers.Referer) || root(site) + '/' }], seen = {};
    // the page, the player inside it and, where there is one, the player inside that
    for (let n = 0; todo.length && n < 4; n++) {
      const p = todo.shift(), left = Math.floor((end - Date.now()) / 1000); if (left < 2) break;
      if (seen[p.url]) { n--; continue; } seen[p.url] = 1;
      const inside = vbNamed(p.url); if (inside) return { url: inside, headers: { Referer: root(p.url) + '/', 'User-Agent': ua } };
      const job = evaluateJavascriptViaWebview(p.url, { Referer: p.from }, [VB_SNIFF.replace('LIMIT', String(Math.max(2, left - 2) * 1000))], left);
      const t = await (typeof setTimeout === 'function' ? Promise.race([job, new Promise(r => setTimeout(() => r(''), left * 1000))]) : job);
      let got = {}; try { got = JSON.parse(t || '{}'); } catch (e) { }
      for (const u of (got.media || []).filter(vbIsFilm).slice(0, 4)) {
        const h = { Referer: root(got.at || p.url) + '/', Origin: root(got.at || p.url), 'User-Agent': got.ua || ua };
        if (!/\.m3u8|\.txt/i.test(u) || await this.__plays(u, h)) return { url: u, headers: h };
      }
      todo.unshift(...(got.frames || []).filter(u => /^https:/i.test(u) && !VB_ADVERT.test(u)).slice(0, 2).map(url => ({ url, from: root(got.at || p.url) + '/' })));
    }
    return null;
  }
  async __plays(url, h) {
    try {
      const t = (await this.__text(url, h, 8)).text; if (/METHOD=SAMPLE-AES|KEYFORMAT="(?!identity")/i.test(t)) return false;
      let d = 0; for (const m of t.matchAll(/#EXTINF:([\d.]+)/g)) d += +m[1] || 0;
      return /#EXT-X-STREAM-INF/.test(t) || (d > 0 && !/#EXT-X-ENDLIST/.test(t)) || d >= (__VB.META.short ? 3 : 60);
    } catch (e) { return false; }
  }
  // 0.1.8: playlists rewritten here, so that the player needs neither the site's page nor help from the app.
  // YomiHub (0.7.1+) writes a data: playlist to a file; mpv itself reads "lavf://data:" (Mangayomi, and a separate sound track in both).
  async __streams(list) {
    // The Samsung TV version runs the sources in a Worker. Its own network bridge cuts adverts and the picture in front of a segment, and it takes
    // no data: address up to 0.7.7, so it gets the plain addresses at once.
    const tv = typeof importScripts === 'function', yomi = this.__inYomi(), others = list.some(v => !v.inPng && /^https?:/i.test(v.url));
    const out = await Promise.all(list.map(async v => {
      try {
        // Measuring the segments takes one tiny request each: only when the film has no other direct stream.
        if (v.inPng) return others ? null : await this.__fromPng(v, yomi, tv);
        if (!tv && /^https?:[^?#]+\.m3u8/i.test(v.url)) return await this.__noAds(v, yomi);
      } catch (e) { console.log('playlist: ' + e.message); if (v.inPng) return null; }
      return v;
    }));
    const left = [].concat(...out.filter(Boolean));
    return left.length ? left : list;
  }
  // <shared> also put into the hand-written YomiHub sources, see tools/build/yomihub-sources.mjs
  async __text(url, headers, secs) {
    const c = secs ? (this.__short = this.__short || new Client({ timeout: secs })) : this.client, r = await c.get(url, headers);
    if (r.statusCode !== 200 || !/^\s*#EXTM3U/.test(r.body)) throw new Error('no playlist, HTTP ' + r.statusCode);
    return { text: r.body, url: (r.request && r.request.url) || url };
  }
  // YomiHub up to 0.7.7 has a filter of its own that also drops the film's re-encoded part (see vbCutAds), so it gets the finished list. The
  // plain address follows as a spare: only the app can reach a host that the network provider blocks.
  async __noAds(v, yomi) {
    let p = await this.__text(v.url, v.headers, 8);
    if (/#EXT-X-STREAM-INF/.test(p.text)) {
      if (/#EXT-X-MEDIA:/.test(p.text)) return v; // separate sound: left alone
      p = await this.__text(vbBest(p.text, p.url).url, v.headers, 8);
    }
    const cut = vbCutAds(p.text, p.url, yomi), t = (await this.__bare(cut || p.text, p.url, v.headers)) || cut;
    if (!t) return v;
    const made = Object.assign({}, v, { url: vbInline(t, yomi), made: true, saveAs: v.url });
    return yomi ? [made, Object.assign({}, v, { quality: v.quality + ' (dự phòng)' })] : made;
  }
  // VSMOV and others glue a real PNG, of another size each time, in front of every MPEG-TS segment: the player takes the film for a picture.
  // The list starts each segment behind the picture's 8 byte signature: an MPEG-TS reader looks for the first packet by itself. "#.ts" is
  // never sent; it outweighs ".png" when the player guesses the format. A range longer than the file ends with the file. '' = nothing of the kind.
  async __bare(text, base, headers) {
    const lines = text.split(/\r?\n/).map(l => (l && l[0] !== '#' ? vbJoin(base, l.trim()) : l)), seg = lines.filter(l => l && l[0] !== '#');
    if (!seg.length || seg.some(u => /^[^?#]+\.(?:ts|m2ts|m4s|mp4|aac)(?:[?#]|$)/i.test(u)) || /#EXT-X-(?:BYTERANGE|MAP)|#EXT-X-KEY:(?!.*METHOD=NONE)/.test(text)) return '';
    const r = await this.client.get(seg[0], Object.assign({}, headers, { Range: 'bytes=1-3' }));
    if (r.statusCode !== 206 || r.body !== 'PNG') return '';
    return lines.map(l => (l && l[0] !== '#' ? '#EXT-X-BYTERANGE:1000000000@8\n' + l.replace(/#.*$/, '') + '#.ts' : l)).join('\n');
  }
  // one chunk header of a picture; asked for alone, because an app may read the bytes as text and shift what follows
  async __chunk(u, from, headers) {
    const r = await this.client.get(u, Object.assign({}, headers, { Range: 'bytes=' + from + '-' + (from + 7) })), b = String(r.body);
    if (r.statusCode !== 206 || b.length !== 8) throw new Error('picture not as expected, HTTP ' + r.statusCode);
    return { size: ((b.charCodeAt(0) << 24) | (b.charCodeAt(1) << 16) | (b.charCodeAt(2) << 8) | b.charCodeAt(3)) >>> 0, type: b.slice(4) };
  }
  // the first byte behind the picture; 0 = not such a picture
  async __pngEnd(u, headers) {
    for (let n = 0, at = 8; n < 12; n++) {
      const c = await this.__chunk(u, at, headers);
      if (c.type === 'IEND') return at + 12;
      if (!/^[A-Za-z]{4}$/.test(c.type) || c.size >= 65536) return 0;
      at += 12 + c.size;
    }
    return 0;
  }
  // </shared>
  async __fromPng(v, yomi, tv) {
    const m = /^data:[^,]*;base64,(.*)$/.exec(v.url), p = m ? { text: vbUtf8(m[1]), url: '' } : await this.__text(v.url, v.headers);
    const best = vbBest(p.text, p.url), jobs = [this.__sized(best.url, v.headers)];
    if (best.audio) jobs.push(this.__sized(best.audio, v.headers));
    const t = await Promise.all(jobs);
    const more = t[1] ? [{ file: vbInline(t[1], tv), label: best.audioName || 'Audio' }] : [];
    return Object.assign({}, v, { url: vbInline(t[0], yomi), audios: more.concat(v.audios || []), made: true });
  }
  // Two layouts. Since 02/01/2027 the film stands behind a small whole picture, up to the end of the file (a longer range ends there too). Before, it was the data of the
  // picture's "raWa" chunk, from byte 197 to 16 bytes before the end (checksum, end of picture).
  async __sized(url, headers) {
    const p = await this.__text(url, headers), lines = p.text.split(/\r?\n/), want = [];
    lines.forEach((l, i) => {
      const map = /^#EXT-X-MAP:.*URI="([^"]+)"/.exec(l);
      if (map || (l && l[0] !== '#')) want.push({ i, map: !!map, url: vbJoin(p.url, map ? map[1] : l.trim()) });
    });
    if (!want.length) throw new Error('empty playlist');
    const old = await this.client.get(want[want.length - 1].url, Object.assign({}, headers, { Range: 'bytes=193-196' }));
    const inside = old.statusCode === 206 && old.body === 'raWa', at = inside ? 197 : await this.__pngEnd(want[want.length - 1].url, headers);
    if (!at) throw new Error('segment not as expected');
    let next = 0;
    const size = async u => {
      for (let n = 0; ; n++) {
        try {
          const r = await this.client.get(u, Object.assign({}, headers, { Range: 'bytes=' + (inside ? '193-196' : (at - 8) + '-' + (at - 5)) })), h = r.headers || {};
          const k = Object.keys(h).find(x => x.toLowerCase() === 'content-range'), all = k ? +String(h[k]).split('/')[1] : 0;
          if (r.statusCode === 206 && r.body === (inside ? 'raWa' : 'IEND') && all > at + 16) return all - at - (inside ? 16 : 0);
          throw new Error('segment not as expected, HTTP ' + r.statusCode);
        } catch (e) { if (n) throw e; }
      }
    };
    const work = async () => { while (next < want.length) { const w = want[next++]; w.size = inside || w.map ? await size(w.url) : 1000000000; } };
    await Promise.all(Array.from({ length: 10 }, work));
    want.forEach(w => {
      lines[w.i] = w.map ? '#EXT-X-MAP:URI="' + w.url + '",BYTERANGE="' + w.size + '@' + at + '"' : '#EXT-X-BYTERANGE:' + w.size + '@' + at + '\n' + w.url;
    });
    return lines.filter(l => l && !/^# /.test(l)).join('\n');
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
    if (m.itemType === 1 && m.webPlayer && typeof createHlsProxyUrl === 'function') prefs.push({ key: 'WEB_SERVER', listPreference: { title: 'Máy chủ WebView "(web)"', summary: '%s', valueIndex: 0, entries: ['Luôn thêm (mỗi tập chờ thêm tối đa 12 giây)', 'Chỉ khi không có máy chủ khác', 'Tắt'], entryValues: ['on', 'auto', 'off'] } });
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

// ---- 0.1.8: the film of a page (see __webStream; the APKs do the same in PageStream.kt)
const VB_ADVERT = /googlesyndication|doubleclick|google-analytics|googletagmanager|(?:^|[\/._-])(?:vast|vpaid|preroll|midroll|adserver|ads?)(?:[\/._?-]|$)/i;
function vbIsFilm(u) {
  const m = /^https?:\/\/([^\/?#:]+)([^?#]*)/i.exec(u || '');
  if (!m || VB_ADVERT.test(u) || /^(?:localhost|.*\.local|\d+|(?:0|10|127|169\.254|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.[\d.]+)$/i.test(m[1])) return false;
  return /\.(?:m3u8|mp4|webm)(?:[?#&\/]|$)|\/(?:master|playlist|index)\.txt/i.test(u) && !/\.(?:ts|m4s|aac|m4a|mp3|ogg|wav)$/i.test(m[2]);
}
// a public player with the playlist behind "url=", or a plain file
function vbNamed(page) {
  const m = /[?&](?:url|file|src)=(https?(?::|%3a)[^&#]+)/i.exec(page); let u = m ? m[1] : '';
  if (u && !/^https?:\/\//i.test(u)) try { u = decodeURIComponent(u); } catch (e) { u = ''; }
  return vbIsFilm(u) ? u : /^[^?#]+\.(?:m3u8|mp4)(?:[?#]|$)/i.test(page) && vbIsFilm(page) ? page : '';
}
// Runs in the page: keeps it silent, presses play, and reports the addresses that its player asked for, or else the players inside it.
const VB_SNIFF = '(' + function (limit) {
  if (window.__vbSniff) return; window.__vbSniff = 1;
  var t0 = Date.now(), media = [], frames = [], first = 0, id, film = /\.(?:m3u8|mp4|webm)(?:[?#&\/]|$)|\/(?:master|playlist|index)\.txt/i;
  function add(u) { u = String(u || ''); if (/^https?:/i.test(u) && film.test(u) && media.indexOf(u) < 0) media.push(u); }
  function look(d) {
    var v = d.querySelectorAll('video'), i, e, b;
    for (i = 0; i < v.length; i++) { v[i].muted = true; add(v[i].currentSrc || v[i].src); try { e = v[i].play(); if (e && e.catch) e.catch(function () { }); } catch (x) { } }
    for (v = d.querySelectorAll('video source'), i = 0; i < v.length; i++) add(v[i].src);
    for (v = (d.defaultView || window).performance.getEntriesByType('resource'), i = 0; i < v.length; i++) add(v[i].name);
    b = d.querySelector('.jw-icon-display,.vjs-big-play-button,.plyr__control--overlaid,.art-control-playAndPause'); if (b && !media.length) b.click();
    for (v = d.querySelectorAll('iframe'), i = 0; i < v.length; i++) {
      e = null; try { e = v[i].contentDocument; } catch (x) { }
      if (e && e.body && e.body.children.length) { try { look(e); } catch (x) { } }
      else { b = v[i].src || v[i].getAttribute('data-src') || ''; if (/^https:/i.test(b) && (v[i].offsetWidth >= 200 || v[i].allowFullscreen) && frames.indexOf(b) < 0) frames.push(b); }
    }
  }
  function tick() {
    try { look(document); } catch (x) { }
    var t = Date.now() - t0; if (media.length && !first) first = Date.now();
    // the playlist inside a master list, or the film after its advert, may follow at once
    if (!((first && Date.now() - first > 700) || (frames.length && !media.length && t > 2500) || t > limit)) return;
    clearInterval(id); window.flutter_inappwebview.callHandler('setResponse', JSON.stringify({ media: media, frames: frames, ua: navigator.userAgent, at: location.href }));
  }
  id = setInterval(tick, 400); tick();
} + ')(LIMIT);';

// ---- 0.1.8: playlists (see __streams)
function vbJoin(base, ref) {
  if (/^https?:/i.test(ref) || !base) return ref;
  const o = /^(https?:)\/\/[^\/?#]+/i.exec(base);
  if (ref.startsWith('//')) return o[1] + ref;
  const path = (ref[0] === '/' ? ref : base.slice(o[0].length).replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + ref), q = path.search(/[?#]/), cut = q < 0 ? path.length : q, out = [];
  path.slice(0, cut).split('/').forEach((x, i, a) => { if (x === '..') { if (out.length > 1) out.pop(); } else if (x !== '.') out.push(x); });
  return o[0] + (out[0] === '' ? '' : '/') + out.join('/') + path.slice(cut);
}
// the sharpest picture of a master playlist and the sound that belongs to it
function vbBest(text, base) {
  const l = text.split(/\r?\n/).map(x => x.trim()).filter(Boolean), pics = [];
  l.forEach((x, i) => { if (/^#EXT-X-STREAM-INF/.test(x) && l[i + 1]) pics.push({ url: vbJoin(base, l[i + 1]), rate: +(/[:,]BANDWIDTH=(\d+)/.exec(x) || [])[1] || 0, group: (/AUDIO="([^"]+)"/.exec(x) || [])[1] }); });
  if (!pics.length) return { url: base };
  const p = pics.reduce((a, b) => (b.rate > a.rate ? b : a));
  const s = l.filter(x => p.group && /^#EXT-X-MEDIA:.*TYPE=AUDIO/.test(x) && x.indexOf('GROUP-ID="' + p.group + '"') >= 0 && /URI="/.test(x)), a = s.find(x => /DEFAULT=YES/.test(x)) || s[0];
  return { url: p.url, audio: a ? vbJoin(base, /URI="([^"]+)"/.exec(a)[1]) : '', audioName: a ? (/NAME="([^"]*)"/.exec(a) || [])[1] : '' };
}
// Film directories splice adverts into the film between #EXT-X-DISCONTINUITY tags: same host, another folder. A folder inside the film's own
// (KKPhim "convertv9/") is the film itself, encoded again with a line of text over it, and stays. '' = nothing to cut.
// [whole]: also return a list with such a part when there is no advert.
function vbCutAds(text, base, whole) {
  if (!/#EXT-X-DISCONTINUITY\s/.test(text) || !/#EXT-X-ENDLIST/.test(text)) return '';
  const AD = /adjump|\/ads?\/|[\/_-]ads?[_-]|quangcao|qc_|advert|\/promo\/|doubleclick/i, head = [], blocks = [{ lines: [], dirs: [], urls: [], time: 0 }];
  let wait = [], on = false, time = 0;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(), b = blocks[blocks.length - 1];
    if (!l) continue;
    if (l === '#EXT-X-DISCONTINUITY') { on = true; if (b.urls.length) blocks.push({ lines: [], dirs: [], urls: [], time: 0 }); }
    else if (/^#EXTINF/.test(l)) { on = true; time = parseFloat(l.slice(8)) || 0; wait.push(l); }
    else if (l[0] === '#') (on || /^#EXT-X-(?:KEY|MAP)/.test(l) ? wait : head).push(l.replace(/URI="([^"]+)"/, (x, u) => 'URI="' + vbJoin(base, u) + '"'));
    else {
      const u = vbJoin(base, l);
      b.lines.push(...wait, u); b.urls.push(u); b.dirs.push(u.replace(/[?#].*$/, '').replace(/[^\/]*$/, '')); b.time += time; wait = []; time = 0;
    }
  }
  const full = blocks.filter(b => b.urls.length), share = {};
  let total = 0;
  for (const b of full) { total += b.time; for (const d of b.dirs) share[d] = (share[d] || 0) + b.time / b.dirs.length; }
  const main = Object.keys(share).sort((a, b) => share[b] - share[a])[0];
  const keep = full.filter(b => !(b.urls.every(u => AD.test(u)) || (b.dirs.every(d => d.indexOf(main) !== 0) && b.time <= 120 && b.time < total * 0.25)));
  if (!keep.length || (keep.length === full.length && !(whole && full.some(b => b.dirs.every(d => d !== main))))) return '';
  return head.concat(...keep.map((b, i) => (i ? ['#EXT-X-DISCONTINUITY'] : []).concat(b.lines)), wait).join('\n');
}
// ffmpeg looks at the end of the address for a known extension; what follows the "=" of base64 is not read
function vbInline(text, file) {
  let t = text + '\n';
  while (t.length % 3 !== 1) t += '\n';
  const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', o = [];
  for (let i = 0; i < t.length; i += 3) {
    const a = t.charCodeAt(i), b = t.charCodeAt(i + 1), d = t.charCodeAt(i + 2);
    o.push(c[a >> 2] + c[(a & 3) << 4 | b >> 4] + (i + 1 < t.length ? c[(b & 15) << 2 | d >> 6] + c[d & 63] : '=='));
  }
  return (file ? '' : 'lavf://') + 'data:application/vnd.apple.mpegurl;base64,' + o.join('') + (file ? '' : '.m3u8');
}
function vbUtf8(b64) {
  return vbSubText({ file: 'data:text/vtt;base64,' + b64 }).file;
}
