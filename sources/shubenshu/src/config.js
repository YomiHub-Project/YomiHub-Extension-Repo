var BASE_URL = "https://www.shubenshu.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "Mới cập nhật": "/",
    "Huyền huyễn": "/list_1/",
    "Võ hiệp": "/list_2/",
    "Đô thị": "/list_3/",
    "Lịch sử": "/list_4/",
    "Khoa huyễn": "/list_5/",
    "Võng du": "/list_6/",
    "Kinh dị": "/list_7/",
    "Ngôn tình": "/list_8/",
    "Đồng nhân": "/list_9/",
    "Khác": "/list_10/"
  },
  "search": "/e/search/",
  "genrePage": "/",
  "genre": "nav a[href*='/list_']",
  "ch_url": "a.chapterlist@href",
  "ch_list": "#list a[rel=chapter], #list a",
  "item": "li:has(span.s2)",
  "link": "span.s2 a@href",
  "title": "span.s2 a",
  "desc": "span.s5",
  "s_item": "#hotcontent div.item, div.item",
  "s_link": "dt a@href || .image a@href",
  "s_title": "dt a || img@alt",
  "s_cover": "img@img",
  "s_desc": ".btm a || dd",
  "d_title": "#info h1 || h1 || meta[property=og:title]@content",
  "d_author": "#info p:contains(作者) a",
  "d_cover": "#fmimg img@img || meta[property=og:image]@content || img@img",
  "d_desc": "#intro@html || meta[property=og:description]@content || meta[name=description]@content",
  "d_genres": ".con_top a[href*='/list_']",
  "d_status": "#info p.hidden-xs:contains(字) || #info p:contains(状态)",
  "content": "#booktxt"
};
