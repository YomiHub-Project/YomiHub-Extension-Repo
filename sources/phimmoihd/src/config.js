var BASE_URL = "https://phimmoihd.shop";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.4 (25/12/2026): phimmoihd.online chuyển hướng sang phimmoihd.shop (Next.js). Lưới kết quả là "main div.grid";
// dải phim ngang ở chân trang (flex) là phim gợi ý, không phải kết quả tìm.
var G = {
 "tabs": {
  "Phim lẻ": "/phim-le[?page={p}]",
  "Phim bộ": "/phim-bo[?page={p}]",
  "Chiếu rạp": "/phim-chieu-rap[?page={p}]",
  "Thịnh hành": "/phim-thinh-hanh[?page={p}]"
 },
 "search": "/tim-kiem?q={q}[&page={p}]",
 "item": "main div.grid a[href^='/phim/']",
 "title": "img@alt",
 "link": ":self@href",
 "cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content",
 "d_desc": "meta[property=og:description]@content",
 "d_genres": "main a[href^='/the-loai/']",
 "genre": "a[href^='/the-loai/'], a[href^='/quoc-gia/']",
 "genrePage": "/",
 "ch_list": "a[href*='/tap-']"
};
