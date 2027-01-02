var BASE_URL = "https://thegioitruyen.vn";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/truyen/[page/{p}/]"
 },
 "search": "/search/{q}[/page/{p}/]",
 "item": "div.tgt-card > a.tgt-card-thumb",
 "title": "img@alt",
 "link": ":self@href",
 "ch_list": "#chapter-list a",
 "ch_reverse": true,
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": ".tgt-info-thumb img@img || meta[property=og:image]@content",
 "d_author": ".tgt-meta-table tr:contains(Tác giả) td",
 "d_status": ".tgt-meta-table tr:contains(Tình trạng) td",
 "d_genres": ".tgt-meta-table a.tgt-genre-tag, a.tgt-genre-tag",
 "d_desc": ".tgt-desc || meta[property=og:description]@content || meta[name=description]@content",
 "cover": "img@img",
 "pages": "div.tgt-reader-pages img",
 "genre": "a[href*='/the-loai/']"
};