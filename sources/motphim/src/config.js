var BASE_URL = "https://motphimchill1.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.5 (30/12/2026): motchill.one không còn trả lời; motphim.com chuyển hướng sang motphimchill1.com (giao diện mp-card,
// tập /xem-phim/<phim>/tap-NN/?server=<tên>, luồng .m3u8 nằm sẵn trong trang xem).
var G = {
 "tabs": {
  "Phim mới": "/kho-phim-moi/[?page={p}]",
  "Phim bộ": "/phim-bo-moi/[?page={p}]",
  "Phim lẻ": "/phim-le-moi/[?page={p}]",
  "Hoạt hình": "/hoat-hinh/[?page={p}]",
  "Chiếu rạp": "/phim-chieu-rap/[?page={p}]"
 },
 "search": "/tim-kiem/?s={q}[&page={p}]",
 "item": "article.mp-card",
 "title": "h3.mp-card-title a@title || img@alt",
 "link": "a.mp-card-thumb@href || a@href",
 "cover": "img@img",
 "desc": ".mp-card-badge",
 "next": "a[href*='page=']",
 "d_title": "h1.mp-detail-title || h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@src",
 "d_desc": ".mp-rich-text p || meta[name=description]@content",
 "d_status": ".mp-chip-badge.is-accent",
 "d_genres": ".mp-detail-chips a[href*='/the-loai-phim/']",
 "genre": "a[href*='/the-loai-phim/']",
 "ch_list": ".mp-ep-panel a.mp-ep-btn"
};

// Phim đã lưu từ các bản trước giữ link của tên miền cũ (/movie/<slug>/, /xem-phim/<slug>/tap-N-sv-K/).
function mpSlug(url) {
  var m = /^https?:\/\/[^\/]+\/(?:movie|phim|intro|xem-phim)\/([^\/?#]+)/i.exec(String(url || ''));
  return m ? m[1] : '';
}
function mpMovie(url) {
  var s = mpSlug(url);
  return s ? BASE_URL + '/phim/' + s + '/' : url;
}
function mpEp(url) {
  var m = /\/tap-0*([^\/?#]+?)(?:-sv-\d+)?\/?(?:[?#].*)?$/i.exec(String(url || ''));
  return m ? m[1].toLowerCase() : '';
}
