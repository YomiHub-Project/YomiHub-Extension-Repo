var BASE_URL = "https://www.piaotia.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "req": {
  "charset": "gbk"
 },
 "tabs": {
  "全部文章": "/booksort/0/{p}.html",
  "玄幻魔法": "/booksort1/0/{p}.html",
  "武侠修真": "/booksort2/0/{p}.html",
  "都市言情": "/booksort3/0/{p}.html",
  "历史军事": "/booksort4/0/{p}.html",
  "网游竞技": "/booksort5/0/{p}.html",
  "科幻小说": "/booksort6/0/{p}.html",
  "恐怖灵异": "/booksort7/0/{p}.html",
  "同人漫画": "/booksort8/0/{p}.html",
  "全本小说": "/quanben/index.html"
 },
 "item": "table.grid tr:has(td a[href*='bookinfo'])",
 "link": "td:first-child a@href || a[href*='bookinfo']@href",
 "title": "td:first-child a || a[href*='bookinfo']",
 "desc": "td:nth-child(3)",
 "d_title": "#centerm h1 || h1 || meta[property=og:title]@content",
 "d_cover": "img[src*='/files/article/image/']@img || meta[property=og:image]@content || img@img",
 "d_desc": "#centerm td:contains(内容简介) || meta[property=og:description]@content || meta[name=description]@content",
 "ch_url": "a[href*='/html/'][href$='/index.html']@href || a:contains(查看全部章节)@href || a[href*='/html/']:has(img)@href",
 "ch_list": "div.centent ul li a",
 "s_item": "table.grid tr:has(td a[href*='bookinfo'])",
 "s_link": "a[href*='bookinfo']@href",
 "s_title": "a[href*='bookinfo']",
 "genre": "div.navinner a[href*='booksort']"
};
