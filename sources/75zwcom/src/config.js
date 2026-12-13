var BASE_URL = "https://m.75biquge.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[?page={p}]"
 },
 "search_post": {
  "url": "/search.html",
  "body": "369koolearn={q}"
 },
 "ch_url": "a:contains(目录)@href",
 "ch_list": "ul.read a",
 "ch_next": "a:contains(下一页)",
 "item": "ul.vlist > li",
 "link": "a@href",
 "title": "[class*=name]",
 "s_item": "ul.list > li, div.layui-btn-container a[href*=xiaoshuo], ul.vlist > li",
 "s_link": "p.bookname a@href || a@href || :self@href",
 "s_title": "p.bookname a || a@title || :self@title || [class*=name]",
 "s_cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "content": "div.content"
};
