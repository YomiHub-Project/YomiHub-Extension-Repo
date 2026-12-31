var BASE_URL = "https://www.haiboluo.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
if (/^https?:\/\/(?:www\.)?shubenshu\.com$/i.test(BASE_URL)) BASE_URL = "https://www.haiboluo.com";
function S_URL(u) {
  u = String(u || "");
  return u.replace(/^https?:\/\/(?:www\.)?shubenshu\.com(?=\/|$)/i, BASE_URL);
}
var G = {
  "tabs": {
    "Huyền huyễn": "/list_1[_{p}]/",
    "Võ hiệp": "/list_2[_{p}]/",
    "Đô thị": "/list_3[_{p}]/",
    "Lịch sử": "/list_4[_{p}]/",
    "Khoa huyễn": "/list_5[_{p}]/",
    "Võng du": "/list_6[_{p}]/",
    "Kinh dị": "/list_7[_{p}]/",
    "Ngôn tình": "/list_8[_{p}]/",
    "Đồng nhân": "/list_9[_{p}]/",
    "Khác": "/list_10[_{p}]/",
    "Mới cập nhật": "/"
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
