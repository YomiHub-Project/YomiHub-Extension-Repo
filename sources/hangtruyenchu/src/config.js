var BASE_URL = "https://hangtruyenchu.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/danh-sach[?page={p}]"
 },
 "search": "/danh-sach?keyword={q}[&page={p}]",
 "item": "article.story-detail-card, div.story-item",
 "title": "img@alt || a.detail-title-link || a.story-title",
 "link": "a@href",
 "ch_list": "a.chapter-item-link",
 "d_title": "h1.story-title span.align-middle || h1.story-title || .story-header h2 span.align-middle:not(.badge) || .story-header h2 || meta[property=og:title]@content || title",
 "d_cover": "img.story-poster@img || .story-header img.story-poster@img || meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_author": ".story-header a[href*='/tac-gia/']",
 "d_genres": "a.tag-pill[href*='/danh-sach?cat=']",
 "d_desc": "div.story-desc-content || .content-text || meta[name=description]@content",
 "cover": "img@img",
 "content": "div.chapter-content",
 "genre": "a[href*='/danh-sach?cat=']"
};
