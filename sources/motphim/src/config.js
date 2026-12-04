var BASE_URL = "https://motchill.one";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.1 (04/12/2026): motphimc.my lỗi 521; motchill.one (PhimMoiChill) còn sống — giao diện movie-card, tập /xem-phim/.
var G = {
 "tabs": {
  "Phim mới": "/movie/[page/{p}/]",
  "Hoạt hình": "/genres/hoat-hinh/[page/{p}/]",
  "Hành động": "/genres/hanh-dong/[page/{p}/]"
 },
 "search": "/[page/{p}/]?s={q}&post_type=movie",
 "item": "article.movie-card",
 "title": "h3 || h2 || a.movie-link@title || img@alt",
 "link": "a.movie-link@href || a@href",
 "cover": "img@img",
 "pageSize": 20,
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@src",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "ch_list": "a[href*='/xem-phim/'][href*='-sv-0']",
 "ch_fallback_single": "Xem phim"
};
