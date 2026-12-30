var BASE_URL = "https://guphim.cfd";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.4 (25/12/2026): guphimz.com chuyển hướng sang guphim.cfd. Danh sách, tìm kiếm, tập đọc được; đường dẫn luồng bị trang
// mã hoá nên tiện ích không giải.
var G = {
 "tabs": {
  "Phim bộ": "/danh-muc/phim-bo[?p={p}]",
  "Phim lẻ": "/danh-muc/phim-le[?p={p}]",
  "Phim mới": "/danh-muc/phim-moi[?p={p}]"
 },
 "search": "/tu-khoa/{q}[?p={p}]",
 "item": "div.card[data-qv-href]",
 "title": ":self@data-qv-name",
 "link": ":self@data-qv-href",
 "cover": ":self@data-qv-poster",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content",
 "d_desc": "meta[property=og:description]@content",
 "d_genres": "main a[href^='/danh-muc-the-loai/']",
 "genre": "a[href^='/danh-muc-the-loai/'], a[href^='/the-loai/'], a[href^='/danh-muc-quoc-gia/']",
 "genrePage": "/"
};
