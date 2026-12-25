var BASE_URL = "https://quanben5.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "玄幻": "/category/1[_{p}].html",
  "首页": "/"
 },
 "search": "/index.php?c=book&a=search&keywords={q}",
 "ch_url": "div.tool_button a@href",
 "ch_list": "ul.list a",
 "item": "ul.list > li, div.pic_txt_list",
 "link": "h3 a@href || a@href",
 "title": "h3 a || a",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": ".pic img@img || meta[property=og:image]@content || img@img",
 "d_author": ".author",
 "d_desc": "meta[name=description]@content || meta[property=og:description]@content",
 "content": "#content, div.content"
};
