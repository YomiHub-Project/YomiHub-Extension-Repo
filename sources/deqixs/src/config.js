var BASE_URL = "https://www.deqixs.org";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "玄幻小说": "/sort/1/{p}.html",
    "仙侠小说": "/sort/2/{p}.html",
    "都市小说": "/sort/3/{p}.html",
    "历史小说": "/sort/4/{p}.html",
    "军事小说": "/sort/5/{p}.html",
    "科幻小说": "/sort/6/{p}.html",
    "言情小说": "/sort/7/{p}.html",
    "Mới cập nhật": "/"
  },
  "search": "/modules/article/search.php?searchkey={q}",
  "item": ".item",
  "title": "a@title || img@alt || h3 a",
  "link": "a@href",
  "ch_list": "#list ul a",
  "d_title": "h1 a || h1 || meta[property=og:title]@content",
  "d_author": "a[href*='authorarticle'] || p:contains(作者)",
  "d_cover": ".item img@img || meta[property=og:image]@content || img@img",
  "d_desc": ".des || meta[name=description]@content",
  "d_status": ".itemtxt p span",
  "content": "#content, .con, .content",
  "s_item": "div.content.book > div.item, div.item",
  "s_title": "h3 a || img@alt",
  "s_link": "h3 a@href || a@href",
  "s_cover": "img@img",
  "s_desc": "li:contains(作者)",
  "genre": "a[href*='/sort/']"
};
