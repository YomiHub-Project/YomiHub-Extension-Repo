var BASE_URL = "https://myreadingmanga.info";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[page/{p}/]"
 },
 "search": "/[page/{p}/]?s={q}",
 "item": "article.entry, article.post, div.post",
 "title": "h2.entry-title a || .entry-title a || a@title || img@alt",
 "link": "h2.entry-title a@href || .entry-title a@href || a@href",
 "cover": "img@img",
 "d_title": "h1.entry-title || h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .entry-content img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "single": true,
 "pages": ".entry-content img",
 "pages_next": "a.post-page-numbers.next, .pagination-next a",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]"
};
