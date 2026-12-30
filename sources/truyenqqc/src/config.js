var BASE_URL = "https://truyenqq.com.vn";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/truyen-moi[?page={p}]",
  "Truyện Hot": "/truyen-hot[?page={p}]",
  "Truyện Full": "/truyen-full[?page={p}]"
 },
 "search": "/tim-kiem?s={q}[&page={p}]",
 "item": "div.inner > div.item, .item:has(div.info h3)",
 "title": "h3.name a || h3 a || .caption h3 || h3 || img@alt",
 "link": "h3.name a@href || h3 a@href || a@href",
 "pageSize": 20,
 "d_title": "h1[itemprop=name] || h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .cover img@img",
 "d_author": ".book-meta .line:has(.fa-user) .result span || .book-meta .line:has(.fa-user) .result",
 "d_status": ".book-meta .label-status",
 "d_genres": ".book-meta .line:has(.fa-folder) .result a[href*='/the-loai/']",
 "d_desc": "meta[name=description]@content",
 "ch_list": "#chapter-list .reading-list .item .item-name a",
 "ch_reverse": true,
 "genre": "a[href*='/the-loai/']"
};