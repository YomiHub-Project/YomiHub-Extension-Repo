var BASE_URL = "https://rophim3.homes";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.5 (30/12/2026): tên miền mới www.rophim.net dùng giao diện khác (Next.js: sw-item, /phim/<slug>, /xem-phim/<slug>); các tên miền cũ
// trong danh sách vẫn dùng giao diện rp-card.
var RP_NET = /^https?:\/\/(?:www\.)?rophim\.net$/i.test(BASE_URL);
// 0.1.6 (30/12/2026): rophim.mobile nay chuyển hướng sang rophim3.homes (giao diện rp-card, mạng Việt Nam vào được, có luồng .m3u8);
// danh sách tập là các nút không có link, trang xem vẫn mở theo địa chỉ /xem-<slug>-<máy chủ>-tap-<n>.html.
var RP_GENRES = 'hanh-dong:Hành Động|tinh-cam:Tình Cảm|hai-huoc:Hài Hước|co-trang:Cổ Trang|tam-ly:Tâm Lý|hinh-su:Hình Sự|chinh-kich:Chính Kịch|vien-tuong:Viễn Tưởng|kinh-di:Kinh Dị|bi-an:Bí Ẩn|phieu-luu:Phiêu Lưu|gia-dinh:Gia Đình|hoc-duong:Học Đường|vo-thuat:Võ Thuật|chien-tranh:Chiến Tranh|khoa-hoc:Khoa Học|than-thoai:Thần Thoại|lich-su:Lịch Sử|am-nhac:Âm Nhạc|the-thao:Thể Thao|tre-em:Trẻ Em|tai-lieu:Tài Liệu|ky-ao:Kỳ Ảo|chinh-tri:Chính Trị|phim-ngan:Phim Ngắn|han-quoc:Hàn Quốc|trung-quoc:Trung Quốc|nhat-ban:Nhật Bản|thai-lan:Thái Lan|viet-nam:Việt Nam|hong-kong:Hồng Kông|dai-loan:Đài Loan|au-my:Âu Mỹ|an-do:Ấn Độ';
// 0.1.4 (24/12/2026): www.rophim.info chuyển hướng sang rophim.mobile; các tên miền cũ bị nhà mạng Việt Nam chặn.
// 0.1.1 (04/12/2026): rophim789.com chuyển hướng sang www.rophim.info (giao diện mới rp-card / rp-ep-item);
// trang xem tập chứa sẵn luồng .m3u8 (ArtPlayer) → X.track bóc luồng, phát trực tiếp bằng trình phát của app.
var G = {
 "tabs": {
  "Kho phim mới": "/kho-phim-moi/[?page={p}]",
  "Phim bộ": "/phim-bo-moi/[?page={p}]",
  "Phim lẻ": "/phim-le-moi/[?page={p}]",
  "Chiếu rạp": "/phim-chieu-rap/[?page={p}]",
  "Hoạt hình": "/hoat-hinh/[?page={p}]",
  "TV Shows": "/tv-shows/[?page={p}]",
  "Thuyết minh": "/phim-thuyet-minh/[?page={p}]"
 },
 "search": "/tim-kiem/?q={q}[&page={p}]",
 "item": "article.rp-card",
 "title": "h4 || a.rp-thumb@title || img@alt",
 "link": "a.rp-thumb@href || a@href",
 "cover": "img@img",
 "pageSize": 20,
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@src",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "d_genres": "a.rp-tag-topic",
 "ch_list": "a.rp-ep-item",
 "ch_fallback_single": "Xem phim"
};
if (RP_NET) G = {
 "tabs": {
  "Phim lẻ": "/phim-le[?page={p}]",
  "Phim bộ": "/phim-bo[?page={p}]",
  "Chiếu rạp": "/c/chieu-rap[?page={p}]",
  "Hoạt hình": "/the-loai/hoat-hinh[?page={p}]"
 },
 "search": "/tim-kiem?q={q}[&page={p}]",
 "item": "div.sw-item",
 "title": ".item-title a || a.v-thumbnail img@alt",
 "link": "a.v-thumbnail[href*='/phim/']@href", // bỏ ô quảng cáo (/c-cl.php) xen trong danh sách
 "cover": "a.v-thumbnail img@data-fallback-src || img@img",
 "desc": ".alias-title a",
 "pageSize": 30,
 "pageParam": "page",
 "d_title": "meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "d_genres": "a.tag-topic[href^='/the-loai/']",
 "genre": "a[href^='/the-loai/']"
};

// 0.1.4: phim đã lưu trong thư viện từ các bản trước còn giữ link kiểu cũ (rophimhd.com/phim/<slug>, tập "<slug>|<tap>").
// Trang mới dùng /phim-<slug>.html và /xem-<slug>-<số>-tap-<n>.html.
function rpOldLink(url) {
  var u = String(url || '').trim();
  var m = /^https?:\/\/[^\/?#]*rophim[^\/?#]*\/(?:phim|xem-phim)\/([^\/?#|]+)(?:[\/|]([^\/?#]*))?/i.exec(u)
    || /^(?:https?:\/\/[^\/?#]*rophim[^\/?#]*\/)?([a-z0-9-]+)\|([^?#]*)$/i.exec(u);
  return m ? { slug: m[1].replace(/\.html$/i, ''), ep: m[2] || '' } : null;
}
function rpMovie(url) {
  var o = rpOldLink(url);
  return o ? BASE_URL + '/phim-' + o.slug + '.html' : url;
}
function rpEpNo(s) {
  var m = /(?:tap|tập|ep)[\s_-]*0*(\d+)/i.exec(String(s || '')) || /^\s*0*(\d+)\s*$/.exec(String(s || ''));
  return m ? m[1] : '';
}
// 0.1.6: tập là nút bấm (không có link); mỗi máy chủ một rp-ep-panel, trang xem mở theo số thứ tự máy chủ và số tập.
function rpButtons(page) {
  var slug = (/\/phim-([^\/?#]+)\.html/i.exec(page) || [])[1], out = [], seen = {};
  if (!slug) return out;
  var panels = C.html(page, G.req).select('.rp-ep-panel');
  for (var i = 0; i < panels.size(); i++) {
    var els = panels.get(i).select('button.rp-ep-item');
    for (var j = 0; j < els.size(); j++) {
      var name = String(els.get(j).text() || '').replace(/^[^0-9A-Za-zÀ-ỹ]+/, '').trim(), no = rpEpNo(name) || (/full/i.test(name) ? 'full' : '');
      if (!no || seen[no]) continue;
      seen[no] = 1;
      out.push({ name: name, url: BASE_URL + '/xem-' + slug + '-' + i + '-tap-' + no + '.html', host: BASE_URL, web: BASE_URL + '/xem-' + slug + '-tap-' + no + '.html' });
    }
  }
  return out;
}
// 0.1.7.1 (01/01/2027): trang nay dùng /xem-<slug>-tap-<n>.html. Địa chỉ có số máy chủ (-0-tap-5) vẫn trả 200 nhưng luôn mở Tập 1.
// Tập đã lưu giữ địa chỉ cũ để không mất tiến độ xem; khi mở thì so số tập trên trang, lệch thì mở địa chỉ mới.
var RP_OPEN = {};
function rpShown(doc) {
  var h = doc.select('h1').first(), all = String(h ? h.text() : '').match(/tập\s*\d+/gi);
  return all ? rpEpNo(all[all.length - 1]) : '';
}
function rpOpen(url) {
  if (RP_OPEN[url]) return RP_OPEN[url];
  var want = rpEpNo((/-tap-[^\/?#.]+/i.exec(url) || [''])[0]), doc = C.html(url, G.req), no = rpShown(doc), page = url;
  if (want && no && no !== want) {
    page = url.replace(/-\d+(-tap-[^\/?#]*\.html).*$/i, '$1');
    if (page !== url) { doc = C.html(page, G.req); no = rpShown(doc); }
    if (no !== want) throw new Error('RoPhim mở nhầm tập ' + (no || '?') + ' thay cho tập ' + want);
  }
  return (RP_OPEN[url] = { url: page, doc: doc });
}
// Link tập hiện nay của một tập lưu theo kiểu cũ: dò theo số tập trong trang phim. Phim lẻ: tập duy nhất.
function rpEpisode(url) {
  var o = rpOldLink(url);
  if (!o) return url;
  var page = rpMovie(url), els = C.html(page, G.req).select(G.ch_list), want = rpEpNo(o.ep);
  for (var i = 0; i < els.size(); i++) {
    var href = els.get(i).attr('href');
    if (!href) continue;
    if (!want || (rpEpNo(els.get(i).text()) || rpEpNo(href.replace(/[?#].*$/, ''))) === want) return X.rel(href, page);
  }
  var btns = rpButtons(page);
  for (i = 0; i < btns.length; i++) if (!want || rpEpNo(btns[i].name) === want) return btns[i].url;
  if (els.size() || btns.length) throw new Error('RoPhim không còn tập ' + o.ep + ' của phim này');
  return page;
}

// --- Giao diện www.rophim.net ---
function rnSlug(url) {
  var o = rpOldLink(url);
  if (o) return o.slug;
  var u = String(url || ''), m = /\/xem-([a-z0-9-]+?)-\d+-tap-[^\/?#]*\.html/i.exec(u) || /\/phim-([a-z0-9-]+)\.html/i.exec(u);
  return m ? m[1] : '';
}
// Link tập: /xem-phim/<slug>?ep=tap-1. Link kiểu cũ "<slug>|tap-1" và "/xem-<slug>-<số>-tap-1.html" cũng đọc được.
function rnEp(url) {
  var u = String(url || ''), m = /[?&]ep=([^&#]+)/.exec(u);
  if (m) return decodeURIComponent(m[1]);
  var o = rpOldLink(u), no = rpEpNo((o && o.ep) || (/-tap-[^\/?#.]+/i.exec(u) || [''])[0]);
  return no ? 'tap-' + no : '';
}
function rnWatch(slug) { var u = BASE_URL + '/xem-phim/' + slug; return C.check(C.get(u), u).text(); }
function rnMovie(slug) { return BASE_URL + '/phim/' + slug; }
// Danh sách tập nằm trong dữ liệu JSON của trang xem: { name, slug, server }, mỗi máy chủ một dòng. Tập đang mở (và tập
// "Full" của phim lẻ) nằm ngoài mảng "episodes", nên quét cả trang rồi xếp lại theo số tập.
function rnEpisodes(html) {
  var s = String(html || '').replace(/\\"/g, '"'), out = [], m, re = /"name":"([^"]*)","slug":"(tap-[^"]*|full)","server":"([^"]*)"/g;
  while ((m = re.exec(s))) out.push({ name: m[1], slug: m[2], server: m[3], no: parseInt(m[2].replace(/^tap-/, ''), 10) || 0, at: out.length });
  out.sort(function (x, y) { return (x.no - y.no) || (x.at - y.at); });
  return out;
}
