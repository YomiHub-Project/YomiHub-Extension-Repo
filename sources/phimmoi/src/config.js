var BASE_URL = "https://phimmoiw.co";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.4 (25/12/2026): phimmois.sh chuyển hướng sang phimmoiw.co (Next.js); phimmoic.ws/.vc báo 522, phimmoii.* không còn phân giải.
// Danh sách, tìm kiếm, tập đọc được. Luồng phát nằm trong "encrypted_url" của trang nhúng (mã hoá) nên tiện ích không giải.
var G = {
 "tabs": {
  "Phim mới": "/danh-sach[?page={p}]",
  "Phim bộ": "/danh-sach/phim-bo[?page={p}]",
  "Phim lẻ": "/danh-sach/phim-le[?page={p}]"
 },
 "search": "/search?q={q}[&page={p}]",
 "item": "div.grid div.group > a[title][href^='/phim/']",
 "title": ":self@title",
 "link": ":self@href",
 "cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content",
 "d_desc": "meta[property=og:description]@content",
 "d_genres": "main a[href^='/the-loai/']",
 "genre": "a[href^='/the-loai/'], a[href^='/quoc-gia/'], a[href^='/nam-phat-hanh/']",
 "genrePage": "/"
};
