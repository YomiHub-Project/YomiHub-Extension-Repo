var BASE_URL = "https://luphim.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "tabs": {
  "Phim mới": "/the-loai/phim-moi-{p}",
  "Mới cập nhật": "/the-loai/phim-cap-nhat-{p}",
  "Phim bộ": "/the-loai/phim-bo-{p}",
  "Phim lẻ": "/the-loai/phim-le-{p}",
  "Phim chiếu rạp": "/the-loai/phim-chieu-rap-{p}",
  "Hoạt hình": "/the-loai/hoat-hinh-{p}"
 },
 "search": "/search?k={q}",
 "item": "div.sw-item",
 "title": "h3 || .title || img@alt || a@title",
 "link": "a@href",
 "ch_list": "div.de-eps a",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "cover": "img@img",
 "d_genres": ".hl-tags a[href*='/the-loai/']",
 "ch_url": "a[href*=\"/xem-phim/\"]@href"
};
