var BASE_URL = "https://wikicv.org";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "urlSingle": true,
 "tabs": {
  "Mới cập nhật": "/",
  "Truyện nam": "/truyen-nam"
 },
 "search": "/tim-kiem?q={q}&qs=1",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]",
 "item": "div.book-list > div.book-item",
 "link": "a@href",
 "title": ".book-title || h3 || img@alt || .info-col a",
 "d_title": "h2 || title",
 "d_cover": ".cover-wrapper img@img",
 "d_desc": ".book-desc-detail",
 "content": "#bookContentBody",
 "d_author": ".cover-info a[href*='/tac-gia/']",
 "genre": "a[href*='tag=']"
};