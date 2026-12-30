var BASE_URL = "https://www.twkan.cc";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "人氣榜": "/ranking/hits[/{p}].html",
    "字數榜": "/ranking/words[/{p}].html",
    "更新榜": "/ranking/update[/{p}].html",
    "全本": "/full[/{p}].html",
    "書庫": "/library[/{p}].html"
  },
  "search": "/search/{q}.html",
  "item": ".bookbox",
  "title": "h2.bookname a",
  "link": "h2.bookname a@href",
  "desc": ".update",
  "pageSize": 12,
  "d_title": "h1.booktitle",
  "d_cover": ".bookcover img@src",
  "d_author": ".booktag a.red",
  "d_genres": ".booktag a.blue",
  "d_desc": ".bookintro || meta[name=description]@content",
  "d_status": ".booktag span.red",
  "ch_rewrite": [
    "/book/([^/]+)\\.html.*$",
    "/chapter/$1.html"
  ],
  "ch_list": "#allchapter dd a",
  "ch_next": "a:contains(下一頁)",
  "content": "#content",
  "c_title": "h1"
};
