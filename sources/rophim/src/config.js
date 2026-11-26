var BASE_URL = "https://rophim789.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "tabs": {
  "Phim bộ": "/phim-bo/[page/{p}/]",
  "Phim lẻ": "/phim-le/[page/{p}/]",
  "Hoạt hình": "/hoat-hinh/[page/{p}/]",
  "Mới cập nhật": "/[page/{p}/]"
 },
 "search": "/?s={q}[&paged={p}]",
 "item": ".sw-item, a.movie-item",
 "title": ":self@data-title || :self@title || h4 || h3 || img@alt || a@title",
 "link": "a@href || :self@href",
 "cover": ":self@data-thumb || img@src",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@src",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "ch_list": "a[href*=-tap-], a[href*=tap-]",
 "single": "Xem phim"
};
