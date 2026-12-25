var BASE_URL = "https://mintteanovel.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "urlSingle": true,
 "tabs": {
  "Mới cập nhật": "/[?page={p}]"
 },
 "search": "/?s={q}",
 "ch_list": "div.chapter-item a",
 "item": "div.story-cover-wrap, div.uk-panel.uk-position-relative > div.uk-overflow-hidden.uk-border-rounded",
 "link": "a@href",
 "title": "strong.slider-title || h2.uk-h3 a || h3 || a@title || img@alt",
 "cover": "img@img",
 "s_item": "article.uk-grid-small:has(a[href*='/truyen/'])",
 "s_link": "h2.uk-h3 a@href || a@href",
 "s_title": "h2.uk-h3 a || a@title",
 "s_cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "content": "div.mtl-ticker-content",
 "ch_reverse": true
};
