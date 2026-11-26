var BASE_URL = "http://vfilm.vn";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "tabs": {
  "Phim miễn phí": "/free",
  "Phim lẻ miễn phí": "/free/phim-le-mien-phi-61",
  "Mới cập nhật": "/[?page={p}]"
 },
 "search": "/Home/filter?keyword={q}",
 "item": "div.content-film-item",
 "title": "h3 || .title || a@title || img@alt",
 "link": "a@href",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "single": "Xem phim"
};
