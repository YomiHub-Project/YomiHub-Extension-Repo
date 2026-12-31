// Selector-driven template. A site's config.js defines `var G = {...}` (see docs/SOURCE_SPEC.md).
// Selector syntax: "css" (text), "css@attr" (attribute), "css@html" (inner html), "css@img" (best image url),
// alternatives separated by " || ". URL patterns use {p} (page), {q} (query), {base}.
var X = {
  // vBook/LeechText elements have no is()/ownText()/closest(): use select/attr/text/html only (0.1.5).
  imgOf: function (el) { var im = el.select('img'); return C.img(im.size() ? im.first() : el); },
  own: function (el) {
    if (typeof el.ownText === 'function') return el.ownText();
    var h = String(el.html() || ''), b;
    do { b = h; h = h.replace(/<([a-z][a-z0-9]*)\b[^>]*>(?:(?!<\1\b)[\s\S])*?<\/\1>/gi, ' '); } while (h !== b);
    return h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  },
  pick: function (root, spec) {
    if (!spec || !root) return '';
    var alts = String(spec).split(' || ');
    for (var i = 0; i < alts.length; i++) {
      var s = alts[i], at = 'text', k = s.lastIndexOf('@');
      if (k > 0 && !/\[[^\]]*@/.test(s.slice(k))) { at = s.slice(k + 1); s = s.slice(0, k); }
      var els = s === ':self' ? null : root.select(s);
      var el = s === ':self' ? root : (els.size() ? els.first() : null);
      if (!el) continue;
      var v = at === 'text' ? el.text() : at === 'html' ? el.html() : at === 'img' ? X.imgOf(el) : at === 'own' ? X.own(el) : el.attr(at);
      if (v) return String(v).trim();
    }
    return '';
  },
  url: function (pat, p, q) {
    var n = C.page(p);
    var u = String(pat);
    // {p} -> page number; [..{p}..] optional block removed on page 1
    u = u.replace(/\[([^\]]*)\]/g, function (m, inner) { return n > 1 ? inner : ''; });
    u = u.replace(/\{p\}/g, String(n)).replace(/\{p0\}/g, String(n - 1)).replace(/\{q\}/g, C.enc(q || '')).replace(/\{base\}/g, BASE_URL);
    return C.fix(u);
  },
  // `s` = 's_' when parsing a search result page whose cards differ from the list pages (G.s_item, G.s_title, ...)
  items: function (doc, s) {
    var k = function (n) { return (s && G[s + n]) || G[n]; };
    var els = doc.select(k('item')), out = [], seen = {};
    for (var i = 0; i < els.size(); i++) {
      var e = els.get(i);
      var link = X.pick(e, k('link') || 'a@href');
      if (!link || seen[link] || /^javascript|#$/.test(link)) continue;
      var name = X.pick(e, k('title') || 'h3 || h2 || a@title || img@alt');
      if (!name) continue;
      seen[link] = 1;
      out.push({ name: name, link: C.fix(link), cover: X.pick(e, k('cover') || 'img@img'), description: X.pick(e, k('desc') || ''), host: BASE_URL });
    }
    return out;
  },
  listPage: function (pat, p, q) {
    var doc = C.html(X.url(pat, p, q), G.req);
    var items = X.items(doc, q ? 's_' : '');
    var more = G.next ? doc.select(G.next).size() > 0 : pat.indexOf('{p}') >= 0 && items.length >= (G.pageSize || 10); // 0.1.5: địa chỉ không có {p} thì trang 2 trùng trang 1
    return Response.success(items, C.next(more && items.length > 0, p));
  },
  // A genre/tag link: page 2 is the address the page itself links to ("/page/2/", "_2.html", "?p=2"...); without such a link, ?page=N.
  urlList: function (u, p) {
    var n = C.page(String(p || '').replace(/^(\d+)\|.*$/, '$1')), at = (/^\d+\|(.+)$/.exec(String(p || '')) || [])[1];
    var pat = u + (u.indexOf('?') > 0 ? '&' : '?') + (G.pageParam || 'page') + '={p}';
    if (G.pageParam || (n > 1 && !at)) return X.listPage(pat, n, '');
    var doc = C.html(at || u, G.req), items = X.items(doc, ''), next = items.length ? X.nextLink(doc, u, n + 1) : '';
    if (next) return Response.success(items, (n + 1) + '|' + next);
    if (n > 1) return Response.success(items);
    var more = !G.urlSingle && (G.next ? doc.select(G.next).size() > 0 : items.length >= (G.pageSize || 10)); // urlSingle: these lists have one page
    return Response.success(items, C.next(more && items.length > 0, 1));
  },
  nextLink: function (doc, u, n) {
    var cut = function (s) { return C.fix(s).replace(/^https?:\/\/[^\/]+/i, '').replace(/#.*$/, '').replace(/&amp;/g, '&'); };
    if (G.urlNext) { var e = doc.select(G.urlNext).first(); return e ? C.fix(e.attr('href') || '') : ''; }
    var base = cut(u).replace(/[\/]+$/, '').replace(/\.html?$/i, '').replace(/[-_]1$/, ''), els = doc.select('a[href]');
    var re = new RegExp('^(?:\\.html?)?(?:\\/?[?&](?:.*&)?(?:page|paged|p|pn|trang)=|\\/(?:page|trang|p)?[-\\/]?|[_-](?:page-?|trang-?)?|\\/index_)' + n + '(?:\\/|\\.html?)?(?:[?&].*)?$', 'i');
    for (var i = 0; i < els.size(); i++) {
      var h = String(els.get(i).attr('href') || '');
      if (h.charAt(0) === '?') h = u.replace(/[?#].*$/, '') + h;
      var c = h ? cut(h) : '';
      if (c && c.indexOf(base) === 0 && re.test(c.slice(base.length))) return C.fix(h.replace(/&amp;/g, '&'));
    }
    return '';
  },
  browse: function (input, p) {
    var pat = (G.tabs && G.tabs[input]) || input;
    return X.listPage(pat, p, '');
  },
  search: function (key, p) {
    // q_cut: regex; sites whose search breaks on punctuation only get the text before it
    if (G.q_cut && !C.isUrl(key)) key = String(key).split(new RegExp(G.q_cut))[0].trim() || key;
    if (C.isUrl(key)) return X.urlList(C.fix(key), p);
    if (G.search_post) {
      // POST search form: { url, body } — body uses {q}; results are parsed like any list page
      var doc = C.html(X.url(G.search_post.url, p, key), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: String(G.search_post.body).replace(/\{q\}/g, C.enc(key)) });
      var items = X.items(doc, 's_');
      return Response.success(items, null);
    }
    if (G.search_json) return X.jsonSearch(G.search_json, key, p);
    return X.listPage(G.search, p, key);
  },
  // JSON search API: { url, list: 'data.items' (dot path, '' = root array), title, link ('/truyen/{slug}' template or field), cover }
  jsonSearch: function (J, key, p) {
    var d = C.json(X.url(J.url, p, key), G.req);
    if (J.list) J.list.split('.').forEach(function (k) { d = d && d[k]; });
    var fill = function (o, t) { return String(t || '').indexOf('{') >= 0 ? String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] == null ? '' : o[k]; }) : (o[t] == null ? '' : String(o[t])); };
    var out = [];
    (d || []).forEach(function (o) {
      var name = fill(o, J.title || 'title'), link = fill(o, J.link || 'url');
      if (name && link) out.push({ name: name, link: C.fix(link), cover: C.fix(fill(o, J.cover || 'cover')), description: J.desc ? fill(o, J.desc) : '', host: BASE_URL });
    });
    return Response.success(out, J.paged && out.length ? C.next(true, p) : null);
  },
  // G.genre / G.genrePage override the selector and the page; by default the genre menu of the home page is read.
  genre: function () {
    var doc = C.html(C.fix(G.genrePage || '/'), G.req);
    var els = doc.select(G.genre || "a[href*='/the-loai'], a[href*='/genre'], a[href*='/category/'], a[href*='/categories/'], a[href*='/tag/']"), out = [], seen = {};
    for (var i = 0; i < els.size(); i++) {
      var title = String(els.get(i).text() || '').replace(/\s+/g, ' ').trim(), input = C.fix(els.get(i).attr('href'));
      if (!title || title.length > 40 || !input || seen[title.toLowerCase()] || seen[input] || /\/(?:the-loai|genres?|category|categories|tag)\/?$/.test(input)) continue;
      seen[title.toLowerCase()] = seen[input] = 1;
      out.push({ title: title, input: input, script: 'search.js' });
    }
    return Response.success(out);
  },
  detail: function (url) {
    if (/\.(?:mp4|m3u8)(\?|$)/i.test(url)) {
      var n = url.split('/').pop().replace(/[?#].*$/, '');
      return Response.success({
        name: n,
        cover: C.fix(url.replace(/\.(?:mp4|m3u8).*/i, '.jpg')),
        author: '',
        description: n,
        detail: '',
        ongoing: false,
        genres: [],
        host: BASE_URL
      });
    }
    var doc = C.html(url, G.req);
    var genres = G.d_genres ? doc.select(G.d_genres).map(function (a) { return { title: a.text(), input: C.fix(a.attr('href')), script: 'search.js' }; }) : [];
    var status = X.pick(doc, G.d_status);
    return Response.success({
      name: X.pick(doc, G.d_title || 'h1'), cover: C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content')),
      author: X.pick(doc, G.d_author), description: X.pick(doc, (G.d_desc || 'meta[name=description]@content').replace(/$/, '')),
      detail: status ? 'Tình trạng: ' + status : '', ongoing: C.ongoing(status), genres: genres, host: BASE_URL
    });
  },
  // resolve a page-relative href ("p-2.html") against the URL of the page it was found on
  rel: function (h, base) {
    h = String(h || '').trim();
    if (/^(https?:)?\/\//.test(h) || h.charAt(0) === '/') return C.fix(h);
    base = String(base || '').replace(/[?#].*$/, '');
    if (!/^https?:/.test(base)) return C.fix(h);
    // "?page=2" keeps the page path (index.html?page=2), "p-2.html" replaces its last segment
    return h.charAt(0) === '?' ? base + h : base.replace(/[^\/]*$/, '') + h;
  },
  toc: function (url) {
    if (G.ch_action) return X.actionToc(url);
    if (G.single) return Response.success([{ name: G.single === true ? 'Xem / Đọc' : G.single, url: url, host: BASE_URL }]);
    var pages = [url], list = [], seen = {};
    var doc = C.html(G.ch_rewrite ? url.replace(new RegExp(G.ch_rewrite[0]), G.ch_rewrite[1]) : url, G.req);
    if (G.ch_url) { var cu = X.pick(doc, G.ch_url); if (cu) { cu = X.rel(cu, url); doc = C.html(cu, G.req); pages[0] = cu; } } // 0.1.2: relative chapter links resolve against the chapter-list page (Antigravity proposal)
    // 0.0.4: chapter list served by an AJAX endpoint keyed by an id found in the detail page
    //   ch_from: { re: 'data-novel-id="([^"]+)"', url: '/ajax/chapter-archive?novelId=$1' }
    if (G.ch_from) { var cm = new RegExp(G.ch_from.re).exec(doc.html()); if (cm) doc = C.html(C.fix(G.ch_from.url.replace(/\$(\d)/g, function (m, i) { return encodeURIComponent(cm[+i] || ''); })), G.req); }
    for (var guard = 0; guard < (G.ch_maxPages || 60); guard++) {
      var els = doc.select(G.ch_list);
      for (var i = 0; i < els.size(); i++) {
        var a = els.get(i); var href = G.ch_attr ? a.attr(G.ch_attr) : (a.attr('href') || a.attr('data-href'));
        if (!href || href.charAt(0) === '#' || /^javascript:/i.test(href) || seen[href]) continue;
        seen[href] = 1; list.push({ name: (G.ch_name ? X.pick(a, G.ch_name) : a.text()) || a.attr('title'), url: X.rel(href, pages[pages.length - 1]), host: BASE_URL });
      }
      var nx = G.ch_next ? doc.select(G.ch_next).first() : null;
      if (!nx || !nx.attr('href')) break;
      var nu = X.rel(nx.attr('href'), pages[pages.length - 1]);
      if (pages.indexOf(nu) >= 0) break;
      pages.push(nu); if (G.ch_delay) sleep(G.ch_delay); doc = C.html(nu, G.req);
    }
    if (G.ch_reverse) list.reverse();
    // A movie page without an episode list is itself the one episode
    if (!list.length && G.ch_fallback_single) list.push({ name: G.ch_fallback_single === true ? 'Xem phim' : G.ch_fallback_single, url: url, host: BASE_URL });
    return Response.success(list);
  },
  pages: function (url) {
    // pages_suffix: the page list comes from an HTMX/AJAX fragment under the chapter URL (e.g. WeebCentral "/images?...")
    if (G.pages_suffix) url = String(url).replace(/[?#].*$/, '') + G.pages_suffix;
    var out = [], visited = [url], u = url;
    for (var guard = 0; guard < (G.pages_max || 40); guard++) {
      var doc;
      if (G.initmanga) {
        var rr = C.check(C.get(u, G.req), u), bb = rr.text() || '', dec = X.initManga(bb);
        doc = Html.parse(dec ? '<div id="imc-dec">' + dec + '</div>' : bb, u);
      } else doc = C.html(u, G.req);
      var imgs = doc.select(G.initmanga ? '#imc-dec img, ' + (G.pages || '#chapter-content img') : (G.pages || '.page-chapter img, .reading-content img, .chapter-content img'));
      var isAdImg = function (u, imgEl) {
        if (C.isAdBannerImg && C.isAdBannerImg(u)) return true;
        if (imgEl && imgEl.closest && imgEl.closest('.ads, .ad, .ad-banner, .banner-ad, .adsbygoogle, [class*="ads-"], [id*="ads"]')) return true;
        return false;
      };
      if (G.initmanga) {
        // protected canvases: data-enc = base64 of the reversed image url
        var cv = doc.select('#imc-dec canvas[data-enc]');
        for (var ci = 0; ci < cv.size(); ci++) {
          var cu = CryptoJS.enc.Latin1.stringify(CryptoJS.enc.Base64.parse(cv.get(ci).attr('data-enc'))).split('').reverse().join('');
          if (cu && !isAdImg(cu, null) && out.indexOf(cu) < 0) out.push(cu);
        }
      }
      for (var i = 0; i < imgs.size(); i++) {
        var imgEl = imgs.get(i);
        var s = C.img(imgEl);
        if (s && !isAdImg(s, imgEl) && out.indexOf(s) < 0) out.push(s);
      }
      if (!G.pages_next) break;
      var nx = doc.select(G.pages_next).first();
      if (!nx) break;
      var nu = C.fix(nx.attr('href'));
      if (!nu || visited.indexOf(nu) >= 0) break;
      visited.push(nu); u = nu;
    }
    return Response.success(out);
  },
  text: function (url) {
    var r = C.check(C.get(url, G.req), url), body = r.text(G.req && G.req.charset) || '';
    if (G.content_rsc) {
      var raw = X.rscText(body), locked = G.c_locked && new RegExp(G.c_locked, 'i').test(body);
      var lockMsg = locked ? '<p><i>🔒 Chương này bị khoá trên trang gốc — cần đăng nhập/mở khoá tại ' + BASE_URL + ' để đọc tiếp.</i></p>' : '';
      if (raw || locked) return Response.success(X.toParas(raw) + lockMsg, X.pick(Html.parse(body, url), G.c_title || 'h1 || title'));
    }
    if (G.initmanga) { var dc = X.initManga(body); if (dc) return Response.success(C.cleanContent(Html.parse('<div id="imc-dec">' + dc + '</div>', url).select('#imc-dec').first()), X.pick(Html.parse(body, url), G.c_title || 'h1 || h2')); }
    var doc = Html.parse(body, url);
    var el = doc.select(G.content || '#chapter-c, .chapter-c, #chapter-content, .chapter-content, .reading-content').first();
    if (!el) {
      if (/cf_chl|challenge-platform|cf-turnstile|Just a moment/i.test(body.slice(0, 20000))) throw new Error('CLOUDFLARE: trang ' + BASE_URL + ' yêu cầu xác minh. Mở chương bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.');
      // 0.1.7: chương trả phí / khoá: nói đúng lý do thay vì "Không tìm thấy nội dung".
      if (/Chương VIP chỉ đọc trên ứng dụng|dành riêng cho Hội Viên VIP/i.test(body)) return Response.error('CHƯƠNG KHOÁ: trang ' + BASE_URL + ' chỉ mở chương này cho tài khoản VIP hoặc ứng dụng riêng của trang. Các chương không khoá vẫn đọc bình thường.');
      return Response.error('Không tìm thấy nội dung — trang nhận được: "' + (X.pick(doc, 'title') || '?').slice(0, 60) + '" (' + r.status + ', ' + body.length + ' ký tự)' + (body.length < 400 ? ': ' + body.replace(/\s+/g, ' ').slice(0, 200) : ''));
    }
    return Response.success(C.cleanContent(el), X.pick(doc, G.c_title || 'h1 || h2'));
  },
  // ---- WordPress "Init Manga" theme: chapter body is AES-256-CBC encrypted in the page
  // (key = PBKDF2-SHA512(passphrase from InitMangaData.decryption_key, salt, 999 iter, 32 bytes)); needs CryptoJS (load('crypto.js')).
  initManga: function (body) {
    var raw = String(body || '');
    if (typeof CryptoJS === 'undefined') return '';
    var b64re = /src=["']data:text\/javascript;base64,([^"']+)["']/gi, bm;
    while ((bm = b64re.exec(raw))) {
      try {
        var dec = CryptoJS.enc.Utf8.stringify(CryptoJS.enc.Base64.parse(bm[1]));
        if (dec) raw += '\n' + dec;
      } catch (e) {}
    }
    var m = /InitMangaEncryptedChapter\s*=\s*(\{[^{}]+\})/.exec(raw), k = /"decryption_key"\s*:\s*"([^"]+)"/.exec(raw);
    if (!m || !k) return '';
    var o; try { o = JSON.parse(m[1]); } catch (e) { return ''; }
    if (!o || !o.ciphertext) return '';
    var pass = CryptoJS.enc.Utf8.stringify(CryptoJS.enc.Base64.parse(k[1]));
    var key = CryptoJS.PBKDF2(pass, CryptoJS.enc.Hex.parse(o.salt), { hasher: CryptoJS.algo.SHA512, keySize: 8, iterations: 999 });
    try { return CryptoJS.AES.decrypt(o.ciphertext, key, { iv: CryptoJS.enc.Hex.parse(o.iv) }).toString(CryptoJS.enc.Utf8); } catch (e) { return ''; }
  },
  // ---- Next.js App Router helpers (sites whose TOC comes from a Server Action and whose text lives in the RSC stream)
  // Server Action ids change on every deploy: try the known id first, then look the id up by its exported name in the page's chunks.
  rscAction: function (html, name) {
    var srcs = [], m, re = /\/_next\/static\/chunks\/[0-9A-Za-z_.-]+\.js/g;
    while ((m = re.exec(html))) if (srcs.indexOf(m[0]) < 0) srcs.push(m[0]);
    var pat = new RegExp('"([0-9a-f]{40,44})"[^"]{0,200}?"' + name + '"');
    for (var i = 0; i < srcs.length && i < 60; i++) {
      var r = C.get(BASE_URL + srcs[i]); if (!r || !r.ok) continue;
      var mm = pat.exec(r.text() || ''); if (mm) return mm[1];
    }
    return '';
  },
  rscArray: function (body) {
    var lines = String(body || '').split('\n');
    for (var i = 0; i < lines.length; i++) {
      var mm = /^[0-9a-f]+:(\[.*)$/.exec(lines[i]);
      if (mm) { try { var a = JSON.parse(mm[1]); if (a && a.length) return a; } catch (e) { } }
    }
    return null;
  },
  actionToc: function (url) {
    var A = G.ch_action, html = C.check(C.get(url, G.req), url).text() || '';
    var am = new RegExp(A.arg).exec(html);
    if (!am) return Response.error('Không tìm thấy mã truyện trên trang ' + url);
    var payload = JSON.stringify([am[1]]);
    var post = function (id) {
      var r = C.get(url, { method: 'POST', headers: { 'Next-Action': id, 'Accept': 'text/x-component', 'Content-Type': 'text/plain;charset=UTF-8' }, body: payload });
      return r && r.ok ? X.rscArray(r.text()) : null;
    };
    var arr = A.id ? post(A.id) : null;
    if (!arr) { var id2 = X.rscAction(html, A.name); if (id2 && id2 !== A.id) arr = post(id2); }
    if (!arr) return Response.error('Không lấy được danh sách chương (Server Action "' + A.name + '")');
    var base = url.replace(/[?#].*$/, '').replace(/\/+$/, '');
    return Response.success(arr.map(function (c) {
      return { name: String(c[A.title || 'label'] || '') + (A.lock && c[A.lock] ? ' 🔒' : ''), url: base + '/' + c[A.slug || 'slugId'], host: BASE_URL };
    }));
  },
  // Join the self.__next_f.push([1,"..."]) chunks and return the longest text row ("<id>:T<hex byte length>,<text>").
  rscText: function (html) {
    var s = '', m, re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
    while ((m = re.exec(html))) { try { s += JSON.parse(m[1]); } catch (e) { } }
    var best = '', tr = /([0-9a-f]+):T([0-9a-f]+),/g, t;
    while ((t = tr.exec(s))) {
      var n = parseInt(t[2], 16), i = tr.lastIndex, b = 0;
      while (i < s.length && b < n) { var c = s.charCodeAt(i); if (c < 0x80) b += 1; else if (c < 0x800) b += 2; else if (c >= 0xD800 && c <= 0xDBFF) { b += 4; i++; } else b += 3; i++; }
      var txt = s.slice(tr.lastIndex, i);
      if (txt.length > best.length) best = txt;
      tr.lastIndex = i;
    }
    return best;
  },
  toParas: function (txt) {
    if (/<p[\s>]|<br\s*\/?>/i.test(txt)) return txt;
    return txt.split(/\n+/).map(function (l) { l = l.trim(); return l ? '<p>' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>' : ''; }).join('');
  },
  // Video: list servers on the episode page, then sniff a playable stream from each.
  servers: function (url) {
    if (!G.servers) return Response.success([{ title: 'Server', data: url }]);
    var doc = C.html(url, G.req);
    var out = doc.select(G.servers).map(function (e) {
      var d = X.pick(e, G.server_data || ':self@data-link || :self@data-src || :self@href');
      return { title: e.text() || 'Server', data: C.fix(d) };
    }).filter(function (s) { return s.data; });
    return Response.success(out.length ? out : [{ title: 'Server', data: url }]);
  },
  sniff: function (text) {
    if (typeof C !== 'undefined' && C.sniff) return C.sniff(text);
    text = String(text || '').replace(/\\\//g, '/');
    var m = text.match(/https?:[^"'\s<>\\]+?\.m3u8[^"'\s<>\\]*/i) || text.match(/https?:[^"'\s<>\\]+?\.mp4[^"'\s<>\\]*/i);
    return m ? m[0] : '';
  },
  nativeTrack: function (streamUrl, refUrl, ua) {
    var ref = refUrl || (BASE_URL + '/');
    var om = /^https?:\/\/[^/?#]+/i.exec(ref);
    var orig = om ? om[0] : BASE_URL;
    var hdrs = { Referer: ref, Origin: orig };
    if (ua) hdrs['User-Agent'] = ua;
    var clean = (typeof C !== 'undefined' && C.unwrapUrl) ? C.unwrapUrl(streamUrl) : streamUrl;
    var mime = /\.m3u8(?:[?#]|$)/i.test(clean) ? 'application/x-mpegURL' : (/\.mp4(?:[?#]|$)/i.test(clean) ? 'video/mp4' : '');
    return Response.success({ type: 'native', data: clean, mimeType: mime, headers: hdrs });
  },
  track: function (data, depth, refUrl) {
    depth = depth || 0;
    var ua = (G.req && G.req.headers && G.req.headers['User-Agent']) || (typeof UserAgent !== 'undefined' && UserAgent.chrome ? UserAgent.chrome() : '');
    var referer = refUrl || (BASE_URL + '/');
    var rawUrl = String(data || '').trim();
    if (!rawUrl) return Response.error('Không có URL video');
    if (typeof C !== 'undefined' && C.unwrapUrl) {
      var unwrapped = C.unwrapUrl(rawUrl);
      if (unwrapped && unwrapped !== rawUrl) {
        if (/\.(m3u8|mp4)(\?|$)/i.test(unwrapped)) return X.nativeTrack(unwrapped, referer, ua);
        if (depth < 3) return X.track(unwrapped, depth + 1, rawUrl);
      }
    }
    if (/\.(m3u8|mp4)(\?|$)/i.test(rawUrl)) return X.nativeTrack(rawUrl, referer, ua);
    var reqOpt = {};
    if (G.req) { for (var rk in G.req) reqOpt[rk] = G.req[rk]; }
    var reqHdrs = { Referer: referer };
    var om = /^https?:\/\/[^/?#]+/i.exec(referer);
    if (om) reqHdrs.Origin = om[0];
    if (ua) reqHdrs['User-Agent'] = ua;
    if (G.req && G.req.headers) { for (var hk in G.req.headers) reqHdrs[hk] = G.req.headers[hk]; }
    reqOpt.headers = reqHdrs;
    var r = C.get(rawUrl, reqOpt);
    var pageUrl = (r && r.url) || rawUrl;
    var body = (typeof C !== 'undefined' && C.cleanDevTools) ? C.cleanDevTools(r.text() || '') : (r.text() || '');
    var doc = Html.parse(body, pageUrl);
    if (G.video && !depth) {
      var vv = X.pick(doc, G.video);
      if (vv) {
        var vf = C.fix(vv);
        if (/\.(m3u8|mp4)(\?|$)/i.test(vf)) return X.nativeTrack(vf, pageUrl, ua);
        if (depth < 3 && !(C.isAdUrl && C.isAdUrl(vf)) && vf !== pageUrl) {
          var vr = X.track(vf, depth + 1, pageUrl);
          if (vr && vr.code === 0 && vr.data && vr.data.type !== 'webview') return vr;
        }
      }
    }
    var s = X.sniff(body);
    if (s) return X.nativeTrack(s, pageUrl, ua);
    var vidEl = doc.select('video source[src], video[src], source[src*=".m3u8"], source[src*=".mp4"]').first();
    if (vidEl) {
      var vs = C.fix(vidEl.attr('src'));
      if (vs && !(C.isAdUrl && C.isAdUrl(vs))) return X.nativeTrack(vs, pageUrl, ua);
    }
    var lsm = /var\s+list_stream\s*=\s*(\[\[[\s\S]*?\]\]);/.exec(body);
    if (lsm && depth < 3) {
      try {
        var arr = JSON.parse(lsm[1].replace(/\\\//g, '/'));
        if (arr && arr.length) {
          var targetStreamUrl = null;
          for (var i = 0; i < arr[0].length; i++) {
            if (/type\/5|\.m3u8/i.test(arr[0][i])) { targetStreamUrl = arr[0][i]; break; }
          }
          if (!targetStreamUrl && arr[0][0]) targetStreamUrl = arr[0][0];
          if (targetStreamUrl) {
            var lr = X.track(targetStreamUrl, depth + 1, pageUrl);
            if (lr && lr.code === 0 && lr.data && lr.data.type !== 'webview') return lr;
          }
        }
      } catch (e) {}
    }
    if (depth < 3) {
      var ifrs = doc.select(G.iframe || 'iframe[data-primary-player-url], iframe[data-alternate-player-url], iframe[src], iframe[data-src], iframe[data-lazy-src]');
      var tried = 0;
      for (var ii = 0; ii < ifrs.size() && tried < 5; ii++) {
        var ifr = ifrs.get(ii);
        var rawSrc = ifr.attr('data-primary-player-url') || ifr.attr('data-alternate-player-url') || ifr.attr('src') || ifr.attr('data-src') || ifr.attr('data-lazy-src');
        if (!rawSrc) continue;
        var src = C.fix(rawSrc);
        if (!src || src === rawUrl || src === pageUrl || (C.isAdUrl && C.isAdUrl(src))) continue;
        tried++;
        var ir = X.track(src, depth + 1, pageUrl);
        if (ir && ir.code === 0 && ir.data && ir.data.type !== 'webview' && ir.data.data) return ir;
      }
    }
    return Response.error('Không trích xuất được luồng video trực tiếp (.m3u8/.mp4) từ ' + rawUrl);
  }
};
