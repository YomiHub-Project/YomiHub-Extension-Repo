var BASE_URL = "https://rophim.mobile";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.4 (24/12/2026): www.rophim.info chuyển hướng sang rophim.mobile; các tên miền cũ bị nhà mạng Việt Nam chặn.
// 0.1.1 (04/12/2026): rophim789.com chuyển hướng sang www.rophim.info (giao diện mới rp-card / rp-ep-item);
// trang xem tập chứa sẵn luồng .m3u8 (ArtPlayer) → X.track bóc luồng, phát trực tiếp bằng trình phát của app.
var G = {
 "tabs": {
  "Kho phim mới": "/kho-phim-moi/[page/{p}/]",
  "Phim Rổ Phim": "/rophim/[page/{p}/]",
  "Hoạt hình": "/hoat-hinh/[page/{p}/]",
  "PhimMoi": "/phimmoi/[page/{p}/]",
  "MotPhim": "/motphim/[page/{p}/]"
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
 "ch_list": "a.rp-ep-item",
 "ch_fallback_single": "Xem phim"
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
  if (els.size()) throw new Error('RoPhim không còn tập ' + o.ep + ' của phim này');
  return page;
}
