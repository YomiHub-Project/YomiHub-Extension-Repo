var BASE_URL = "https://misskon.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[page/{p}/]"
 },
 "search": "/?s={q}[&page={p}]",
 "item": ".archive-box article.item-list",
 "title": "h2.post-box-title a || .post-thumbnail a@title || img@alt",
 "link": "h2.post-box-title a@href || .post-thumbnail a@href || a@href",
 "cover": ".post-thumbnail img@img || img@img",
 "s_item": ".archive-box article.item-list",
 "s_title": "h2.post-box-title a || .post-thumbnail a@title || img@alt",
 "s_link": "h2.post-box-title a@href || .post-thumbnail a@href || a@href",
 "s_cover": ".post-thumbnail img@img || img@img",
 "ch_list": "div.entry a",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "single": true,
 "pages": ".entry img",
 "pages_next": ".page-link a.post-page-numbers:last-child, a.post-page-numbers.next",
 "genre": "a[href*='/tag/']"
};