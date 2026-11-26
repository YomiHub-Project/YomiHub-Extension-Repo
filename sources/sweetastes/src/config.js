var BASE_URL = "https://wduiwg.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "免費日榜": "/api/book/RankList?pi={p}&ps=20&type=3",
  "免費總榜": "/api/book/RankList?pi={p}&ps=20&type=5",
  "每日上新": "/api/book/RankList?pi={p}&ps=20&type=1",
  "收藏榜": "/api/book/RankList?pi={p}&ps=20&type=0",
  "今日點擊榜": "/api/book/RankList?pi={p}&ps=20&type=7"
 },
 "search": "/search?query={q}&pi={p}",
 "s_item": "article.search-book-item",
 "s_title": "h2 a",
 "s_link": "h2 a@href",
 "s_cover": "img@img",
 "s_desc": ".search-book-intro",
 "d_title": "h1",
 "d_cover": ".bookCover img@img || meta[property=og:image]@content",
 "d_author": ".bookAuthorLink",
 "d_desc": ".bookDescText || meta[name=description]@content",
 "d_status": ".tag-status",
 "d_genres": ".bookTags a",
 "content": "#novelcontent"
};
