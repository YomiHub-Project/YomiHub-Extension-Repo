var BASE_URL = "https://manhwabuddy.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[?page={p}]",
  "Hoàn thành": "/completed/[?page={p}]"
 },
 "search": "/search/?s={q}[&page={p}]",
 "item": ".latest-left",
 "title": "a@title || img@alt || a@title || img@alt",
 "link": "a@href",
 "d_title": "h1.main-info-title || h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img.img-cover@img",
 "d_author": "ul.main-info-list a[href*='/author/'] || ul.main-info-list a[href*='/artist/']",
 "d_genres": "ul.main-info-list a[href*='/genre/']",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]",
 "ch_reverse": true,
 "genre": "a[href*='/genre/']"
};
