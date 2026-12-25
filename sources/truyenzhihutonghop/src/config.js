var BASE_URL = "https://truyendexuat.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/moi-cap-nhat/[page/{p}/]",
  "Truyện mới": "/truyen-moi/[page/{p}/]",
  "Đề cử": "/truyen-de-cu/[page/{p}/]"
 },
 "search": "/[page/{p}/]?s={q}&post_type=manga",
 "ch_list": "#chapterGrid a",
 "ch_reverse": true,
 "item": "ul.ranking-list > li.ranking-item, .category-grid-card-wrap",
 "link": "a@href",
 "title": "[class*=title]",
 "cover": "img@img",
 "s_item": ".category-grid-card-wrap",
 "s_link": "a.category-grid-card@href",
 "s_title": "h3.category-grid-title",
 "s_cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "content": "div.uk-width-1-1.reading"
};
