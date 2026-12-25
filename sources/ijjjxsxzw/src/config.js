var BASE_URL = "https://www.ijjjxsxzw.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "首页更新": "/",
  "穿越小说": "/txt/chuanyue/",
  "重生小说": "/txt/chongshengxiaoshuo/",
  "玄幻魔法": "/txt/xuanhuan/",
  "都市异能": "/txt/dushi/",
  "同人衍生": "/txt/tongrenxiaoshuo/"
 },
 "search_post": {
  "url": "/e/search/index.php",
  "body": "tbname=download&tempid=2&orderby=newstime&myorder=0&show=title,writer&keyboard={q}"
 },
 "item": "div.catalog div.listbg, ul.lines-books > li",
 "link": "span.title a@href || a[href*='/txt/']@href",
 "title": "span.title a@title || span.title a || a[href*='/txt/']",
 "cover": "a.img img@img || img@img",
 "desc": "span.author",
 "s_item": "div.listbg",
 "s_link": "span.title a@href || a.img@href",
 "s_title": "span.title a@title || span.title a",
 "s_cover": "a.img img@img",
 "ch_url": "a[href^='/read/']@href || a:contains(在线阅读)@href",
 "ch_list": "ul.chapter-list li a",
 "d_title": "h1 || meta[property=og:title]@content || title",
 "d_author": "a[href*='/zuozhe/']",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "content": "#view_content_txt, div.view_content"
};
