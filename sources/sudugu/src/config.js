var BASE_URL = "https://www.sudugu520.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "genre": "div.menu ul.clear a[href]",
 "tabs": {
  "最新更新": "/zuixin/[{p}.html]",
  "排行榜": "/paihang/[{p}.html]",
  "完结小说": "/wanjie/[{p}.html]",
  "首页": "/",
  "玄幻小说": "/xuanhuan/[{p}.html]",
  "仙侠小说": "/xianxia/[{p}.html]",
  "都市小说": "/dushi/[{p}.html]",
  "历史小说": "/lishi/[{p}.html]",
  "科幻小说": "/kehuan/[{p}.html]",
  "言情小说": "/yanqing/[{p}.html]"
 },
 "search": "/i/sor.aspx?key={q}",
 "item": "div.item, ul.list.top > li",
 "link": "h3 a@href || a@href",
 "title": "h3 a || h1 a || img@alt || p a",
 "cover": "img@img",
 "d_title": "h1 a || h1 || meta[property=og:title]@content",
 "d_author": "a[href*='zuozhe']",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "div.des p || meta[property=og:description]@content || meta[name=description]@content",
 "ch_list": "#list a",
 "ch_next": "#pages a.gr",
 "content": "div.con"
};
