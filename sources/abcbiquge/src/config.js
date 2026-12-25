var BASE_URL = "https://m.bqg6.xyz";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "req": { "charset": "gbk" },
  "tabs": {
    "Mới cập nhật": "/"
  },
  "search": "/modules/article/waps.php?keyword={q}[&pn={p}]",
  "ch_rewrite": ["/info-(\\d+)/?$", "/wapbook-$1_1/"],
  "ch_list": ".chapter li a",
  "ch_next": "div.page a:contains(下一页)",
  "ch_delay": 200,
  "ch_maxPages": 10,
  "content": "div.text",
  "item": "div.article > div.block, p.line",
  "link": "a[href*='/info-']@href || a.blue@href || a@href",
  "title": "h2 || a.blue || a[href*='/info-'] || a",
  "s_item": "div.cover p.line, p.line",
  "s_link": "a[href*='/info-']@href || a.blue@href",
  "s_title": "a.blue || a[href*='/info-']",
  "s_desc": "a[href*='/author/']",
  "next": "div.page a:contains(下页), div.page a:contains(下一页)",
  "d_title": "h1 || h2 || meta[property=og:title]@content",
  "d_author": "p:contains(作者) a || a[href*='/author/']",
  "d_cover": ".block_img2 img@img || meta[property=og:image]@content || img@img",
  "d_desc": ".intro_info || meta[property=og:description]@content || meta[name=description]@content",
  "d_genres": "p:contains(分类) a[href*='/sort-']",
  "d_status": "p:contains(状态)",
  "genrePage": "/sort.html",
  "genre": "a[href*='/sort-']"
};
