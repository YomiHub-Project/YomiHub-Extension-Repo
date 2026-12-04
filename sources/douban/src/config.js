var BASE_URL = "https://read.douban.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "Mới cập nhật": "/",
    "Miễn phí": "/ebooks/?price=0"
  },
  "search": "/j/search?q={q}",
  "ch_list": "a[href*='/reader/ebook/'], a[href*='/reader/chapter/']",
  "item": "li.works",
  "link": "a.read-btn@href || a.title@href || a[href*='/ebook/']@href",
  "title": "h2.title || .title",
  "cover": "img@img",
  "desc": ".abstract",
  "content": "#article-static-content article"
};
