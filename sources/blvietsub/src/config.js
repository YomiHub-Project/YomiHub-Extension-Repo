var BASE_URL = "https://blvietsub.xyz";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "tabs": {
  "Phim hay": "/phimhay[?page={p}]",
  "Phim bộ": "/phim-bo[?page={p}]",
  "Phim lẻ": "/phim-le[?page={p}]",
  "Phim BL": "/the-loai/phim-bl[?page={p}]"
 },
 "search": "/tim-kiem?q={q}[&page={p}]",
 "item": "div.sw-item",
 "link": "a.v-thumbnail@href || h4.item-title a@href",
 "title": "h4.item-title a || a.v-thumbnail img@alt || img@alt",
 "cover": "img@src",
 "desc": ".pin-new",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@src",
 "d_desc": "meta[name=description]@content || meta[property=og:description]@content",
 "ch_fallback_single": "Xem phim"
};
