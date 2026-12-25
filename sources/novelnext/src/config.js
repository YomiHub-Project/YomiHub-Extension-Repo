var BASE_URL = "https://novelnext.me";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "Mới cập nhật": "/dayvisit/[?page={p}]",
    "Phổ biến": "/allvisit/[?page={p}]",
    "Nổi bật tháng": "/monthvisit/[?page={p}]",
    "Hoàn thành": "/full.html[?page={p}]"
  },
  "search": "/search?keyword={q}[&page={p}]",
  "genrePage": "/",
  "genre": "ul.dropdown-menu a[href*='/genre/'], a[href*='/genre/']",
  "item": ".col-novel-main .list-novel .row, .list-novel .row",
  "title": "h3.novel-title a || h3 a || h3 || a@title || img@alt",
  "link": "h3.novel-title a@href || h3 a@href || a@href",
  "cover": "img@img",
  "s_item": ".col-novel-main .list-novel .row, .col-novel-main .item",
  "s_title": "h3.novel-title a || h3 a || a@title",
  "s_link": "h3.novel-title a@href || h3 a@href || a@href",
  "s_cover": "img@img",
  "next": "ul.pagination li.next a, ul.pagination a[rel=next], ul.pagination li.active + li a, a[href*='?page=']",
  "ch_list": "ul.list-chapter li a, .list-chapter a",
  "d_title": "h3.title || h1 || meta[property=og:title]@content",
  "d_author": "ul.info-meta li:contains(Author) a || .info-meta li:contains(Author) a",
  "d_cover": ".books .book img@img || meta[property=og:image]@content || img@img",
  "d_desc": ".desc-text || meta[name=description]@content",
  "d_genres": "ul.info-meta a[href*='/genre/']",
  "d_status": "ul.info-meta li:contains(Status) a || ul.info-meta li:contains(Status)",
  "content": "#chr-content, #chapter-content"
};
