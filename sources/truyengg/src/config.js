var BASE_URL = "https://truyenggvn.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/truyen-moi-cap-nhat[/trang-{p}.html]",
  "Top ngày": "/top-ngay[/trang-{p}.html]"
 },
 "search_post": {
  "url": "/frontend/search/search",
  "body": "search={q}&type=0"
 },
 "item": ".book_avatar",
 "title": "a@title || img@alt",
 "link": "a@href",
 "cover": "img@data-src || img@data-original || img@src || img@data-fb",
 "s_item": "li",
 "s_link": "a@href",
 "s_title": "p.name",
 "s_cover": "img@src || img@data-fb",
 "s_desc": ".search_info p:last-child",
 "d_title": "h1",
 "d_cover": ".book_avatar img@src || .book_avatar img@data-fb || meta[property=og:image]@content",
 "d_author": ".book-counts__value a[href*='/tac-gia/']",
 "d_status": ".book-counts li:contains(Tình trạng) .book-counts__value",
 "d_genres": ".book-genres ul.list01 li a",
 "d_desc": ".story-detail-info || meta[name=description]@content",
 "ch_list": ".works-chapter-item a",
 "ch_reverse": true,
 "pages": ".page-chapter img, .content_detail img, img.lazy",
 "genre": ".book_tags_content a[href*='/the-loai/']"
};
