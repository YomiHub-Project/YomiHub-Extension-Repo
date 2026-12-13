var BASE_URL = "https://monkeydd.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/truyen-moi.html[?page={p}]",
  "Trang chủ": "/"
 },
 "search": "/tim-kiem?search={q}[&page={p}]",
 "item": ".product-grid .card, .d-flex.space-x-3",
 "title": "img@alt || a.text-title@title || a@title || h6 || h5",
 "link": "a.text-title@href || a@href",
 "cover": "img@img",
 "s_item": ".product-grid .card",
 "s_title": "img@alt || a@title || h6 || h5",
 "s_link": "a@href",
 "s_cover": "img@img",
 "d_title": "h1 || span[itemprop=name] || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "ch_list": ".episode-title a, a[href*='/chuong-']",
 "ch_reverse": true,
 "genre": "a[href*='/the-loai/']"
};
