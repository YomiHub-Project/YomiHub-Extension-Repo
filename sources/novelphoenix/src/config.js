var BASE_URL = "https://novelphoenix.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "Latest": "/latest-release-novels[?page={p}]",
    "Ranking": "/ranking[?page={p}]",
    "All Novels": "/genre-all/sort-new/status-all/all-novel[?page={p}]"
  },
  "search": "/search?keyword={q}[&page={p}]",
  "item": "ul.novel-list > li.novel-item",
  "title": "h4.novel-title",
  "link": "a[href*='/novel/']@href",
  "cover": "img@img",
  "d_title": "h1.novel-title || h1",
  "d_cover": ".cover img@img || meta[property=og:image]@content",
  "d_author": ".author a span || .author a",
  "d_desc": ".summary .content || meta[property=og:description]@content || meta[name=description]@content",
  "d_genres": ".categories ul li a",
  "ch_rewrite": [
    "/novel/([^/]+)/?$",
    "/novel/$1/chapters"
  ],
  "ch_list": "ul.chapter-list li a",
  "content": "#content",
  "c_title": "#content h4 || h1",
  "genre": ".categories a[href*='/genre-'], a[href*='/genre-']"
};
