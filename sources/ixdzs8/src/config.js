var BASE_URL = "https://ixdzs8.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "req": {
  "headers": {
   "User-Agent": "okhttp/4.12.0"
  }
 },
 "tabs": {
  "Mới cập nhật": "/[?page={p}]"
 },
 "search": "/bsearch?q={q}[&page={p}]",
 "item": "li.burl",
 "title": "h3.bname a || h3 a || a@title || img@alt",
 "link": "h3.bname a@href || a@href",
 "cover": ".l-img img@img || img@img",
 "desc": ".l-p2",
 "ch_list": "#a-list ul.u-chapter a",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_author": ".bauthor a || .bauthor",
 "d_desc": "meta[name=description]@content",
 "content": ".page-content, article.page-content, #content, .content"
};
