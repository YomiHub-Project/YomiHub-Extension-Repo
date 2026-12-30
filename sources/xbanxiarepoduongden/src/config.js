var BASE_URL = "https://www.xbanxia.cc";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "男頻熱文": "/list/2_{p}.html",
  "耽美同人": "/list/1_{p}.html",
  "現代情感": "/list/3_{p}.html",
  "古裝迷情": "/list/4_{p}.html",
  "穿越重生": "/list/5_{p}.html",
  "其他言情": "/list/6_{p}.html",
  "首頁": "/"
 },
 "search": "/modules/article/search_t.php?searchkey={q}[&page={p}]",
 "item": ".pop-book, li.pop-book2",
 "title": "h2 || a@title || img@alt",
 "link": "a@href",
 "ch_list": "div.book-list li a",
 "d_title": "div.book-describe h1 || h1",
 "d_author": "p:contains(作者) a || a[href*='/author/']",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "s_item": "li.pop-book2",
 "s_title": "h2 || a@title",
 "s_link": "a@href",
 "s_cover": "img@data-original || img@img",
 "content": "#nr1",
 "genre": "a[href*='/list/']"
};