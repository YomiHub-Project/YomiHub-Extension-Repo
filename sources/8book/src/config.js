var BASE_URL = "https://www.8book.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "最新更新": "/booklists/update/[{p}.html]",
  "熱門排行": "/booklists/rank/[{p}.html]",
  "新書入庫": "/booklists/newrelease/[{p}.html]",
  "全本小說": "/booklists/finish/[{p}.html]",
  "首頁推薦": "/"
 },
 "search": "/search/?key={q}",
 "item": "div.col-4.col-sm-4 > div.mb-1",
 "title": "img@alt || a@title || a",
 "link": "a@href",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_author": "meta[property=og:novel:author]@content || meta[name=author]@content || .item-info-author",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "ch_list": "#chapters a.episode_li",
 "content": "#text, .text, #content, .content",
 "s_item": "a.nowraphide",
 "s_link": ":self@href",
 "s_title": "li.nowraphide",
 "s_desc": "div.row_detail",
 "s_cover": "img@img",
 "q_cut": "[，,：:！!？?]"
};
