var BASE_URL = "https://hangtruyenchu.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/danh-sach[?page={p}]"
 },
 "search": "/danh-sach?keyword={q}[&page={p}]",
 "item": "div.story-item",
 "title": "img@alt || a.story-title",
 "link": "a@href",
 "ch_list": "a.chapter-item-link",
 "d_title": ".story-header h2 span.align-middle:not(.badge) || .story-header h2 || meta[property=og:title]@content || title",
 "d_cover": ".story-header img.story-poster@img || meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_author": ".story-header a[href*='/tac-gia/']",
 "d_genres": ".story-header a[href*='/danh-sach?cat=']",
 "d_desc": ".content-text || meta[name=description]@content",
 "cover": "img@img",
 "content": "div.chapter-content",
 "genre": "a[href*='/danh-sach?cat=']"
};
