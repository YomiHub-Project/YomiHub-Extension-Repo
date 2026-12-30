var BASE_URL = "https://cucbongunu.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[?new_page={p}]"
 },
 "search": "/tim-kiem[/{p}].html?q={q}",
 "item": ".cb-story-card, div.story-item",
 "title": "h3 a || a@title || img@alt",
 "link": "a@href",
 "ch_list": "div.cb-chapter-panel a",
 "ch_name": "span.cb-chapter-meta strong || strong || a@title",
 "ch_reverse": true,
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "pages": ".cb-reader-content img:not([src*='chapter_content_end'])",
 "genrePage": "/tim-kiem.html",
 "genre": "a[href*='/the-loai/']"
};
