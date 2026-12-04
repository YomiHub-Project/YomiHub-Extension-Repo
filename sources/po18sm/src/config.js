var BASE_URL = "https://www.po18sm.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "req": {
    "charset": "gbk"
  },
  "content": "div.content-body, div.panel-body, #content",
  "tabs": {
    "玄幻奇幻": "/list/1-{p}.html",
    "仙侠修真": "/list/2-{p}.html",
    "都市言情": "/list/3-{p}.html",
    "历史穿越": "/list/4-{p}.html",
    "最近更新": "/"
  },
  "item": ".col-sm-index, tr:has(td.nowrap.px13)",
  "title": "h4.book-title a || td.nowrap.px13 a",
  "link": "h4.book-title a@href || td.nowrap.px13 a@href",
  "cover": "img@img",
  "d_title": "h1 || meta[property=og:title]@content",
  "d_author": "a[href*='/author/']",
  "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
  "d_desc": "meta[name=description]@content",
  "ch_list": "ul.list-charts a",
  "s_item": "tr:has(td a[href*='.html'])",
  "s_title": "td a[href*='.html']",
  "s_link": "td a[href*='.html']@href",
  "s_desc": "#booklast a"
};
