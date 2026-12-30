var BASE_URL = "https://dualeotruyen.info";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/"
 },
 "search": "/?s={q}[&page={p}]",
 "item": ".comic-item",
 "title": "h3.comic-title || a@title || img@alt",
 "link": ".comic-title-link a@href || a@href",
 "cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .comic-img img@img",
 "d_desc": "meta[name=description]@content",
 "d_genres": ".tags a[href*='/the-loai/']",
 "ch_list": ".chapter-table tbody tr td a",
 "ch_name": "span.hidden-sm.hidden-xs || :self",
 "ch_reverse": true,
 "pages": ".content-chapter img, .reading-content img, .chapter-content img",
 "genre": "a[href*='/the-loai/']"
};
