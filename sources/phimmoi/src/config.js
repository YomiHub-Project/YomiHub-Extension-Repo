var BASE_URL = "https://phimmoiw.org.uk";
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
  "Phim mới": "/danh-sach[/{p}]",
  "Phim bộ": "/danh-sach/phim-bo[/{p}]",
  "Phim lẻ": "/danh-sach/phim-le[/{p}]"
 },
 "search": "/search[/{p}]?q={q}",
 "item": "a[title][href^='/phim/']",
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

// Phim lưu từ các bản trước giữ link của giao diện cũ: /movie/<phim>/, /xem-phim/<phim>/tap-N-sv-K/, <phim>|N|<link>.
function pmFilm(url) {
  var u = String(url || ''), m = /\/(?:movie|phim|intro|xem-phim)\/([^\/?#|]+)/i.exec(u.split('|')[0]) || /^\/?([a-z0-9-]+)(?:\||$)/i.exec(u);
  return m ? BASE_URL + '/phim/' + m[1] : u;
}
function pmEp(url) {
  var u = String(url || ''), p = u.split('|');
  if (p.length > 1) return p[1];
  var m = /\/(?:phim|xem-phim)\/[^\/?#]+\/([^\/?#]+)/i.exec(u);
  return m ? m[1].replace(/-sv-\d+$/i, '').replace(/^tap-tap-/i, 'tap-') : '';
}
