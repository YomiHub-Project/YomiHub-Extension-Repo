var BASE_URL = "https://xemphimgi.com";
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
  "Mới cập nhật": "/"
 },
 "search": "/?s={q}[&page={p}]",
 "item": ".movie-poster",
 "title": "a@title || img@alt || a@title || img@alt",
 "link": "a@href",
 "ch_list": "div.episodes-grid a",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "ch_reverse": true,
 "ch_fallback_single": true
};
