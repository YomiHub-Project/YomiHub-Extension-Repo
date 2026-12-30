var BASE_URL = "https://hotphim.org";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "req": {
  "headers": {
   "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
   "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
   "Referer": BASE_URL + "/"
  }
 },
 "tabs": {
  "Mới cập nhật": "/",
  "Phim bộ": "/the-loai/phim-bo/[page/{p}/]",
  "Phim lẻ": "/the-loai/phim-le/[page/{p}/]",
  "Phim đang chiếu": "/the-loai/phim-dang-chieu/[page/{p}/]",
  "Phim chiếu rạp": "/the-loai/phim-chieu-rap/[page/{p}/]",
  "Anime": "/the-loai/anime/[page/{p}/]"
 },
 "search": "/[page/{p}/]?s={q}",
 "item": "div.sw-item > a.v-thumbnail",
 "title": "img@alt",
 "link": ":self@href",
 "ch_list": "div.de-eps.is-grid a, div.de-type a.item",
 "ch_name": ".ver span || :self",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "cover": "img@img",
 "d_genres": ".hl-tags a[href*='/the-loai/']"
};
