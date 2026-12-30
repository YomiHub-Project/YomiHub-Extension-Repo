var BASE_URL = "https://read.douban.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "Mới cập nhật": "/",
    "Miễn phí": "q:免费",
    "Ngôn tình": "q:言情",
    "Trinh thám": "q:悬疑",
    "Khoa viễn": "q:科幻"
  },
  "genres": [
    { "title": "Tiểu thuyết", "input": "q:小说" },
    { "title": "Ngôn tình", "input": "q:言情" },
    { "title": "Trinh thám / Huyền nghi", "input": "q:悬疑" },
    { "title": "Khoa học viễn tưởng", "input": "q:科幻" },
    { "title": "Lịch sử", "input": "q:历史" },
    { "title": "Miễn phí", "input": "q:免费" }
  ],
  "search": "/j/search?q={q}",
  "ch_list": "a[href*='/reader/ebook/'], a[href*='/reader/chapter/']",
  "item": "li.works",
  "link": "a.read-btn@href || a.title@href || a[href*='/ebook/']@href",
  "title": "h2.title || .title",
  "cover": "img@img",
  "desc": ".abstract",
  "next": "a.next, a:contains(下一页), a:contains(后页)",
  "content": "#article-static-content article"
};
