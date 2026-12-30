var BASE_URL = "https://nettruyenar.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[?page={p}]",
  "Top ngày": "/tim-truyen?sort=13[&page={p}]",
  "Truyện mới": "/tim-truyen?sort=15[&page={p}]",
  "Đang tiến hành": "/tim-truyen?status=1[&page={p}]",
  "Hoàn thành": "/tim-truyen?status=2[&page={p}]"
 },
 "search": "/tim-truyen?keyword={q}[&page={p}]",
 "genrePage": "/tim-truyen?status=-1&sort=",
 "genre": "a[href^='/tim-truyen/']:not([href='/tim-truyen/'])",
 "item": "div.items div.item",
 "link": "figcaption h3 a@href || .image a@href",
 "title": "figcaption h3 a || .image a@title || img@alt",
 "cover": ".image img@img || img@img",
 "d_title": "h1.title-detail || h1 || meta[property=og:title]@content",
 "d_cover": ".col-image img@img || meta[property=og:image]@content",
 "d_author": ".author .col-xs-8",
 "d_status": ".status .col-xs-8",
 "d_genres": ".kind a[href*='/tim-truyen/'], .kind a[href*='/the-loai/']",
 "d_desc": ".detail-content p || meta[name=description]@content",
 "ch_list": "#nt_listchapter li.row .chapter a",
 "ch_reverse": true,
 "pages": ".reading-detail img, .page-chapter img"
};
