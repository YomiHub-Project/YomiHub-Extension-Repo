var BASE_URL = "https://animehay.ac";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// AnimeHay (WordPress, theme movie-theme). 0.1.3 (Claude, quét bằng Claude in Chrome 16/12/2026):
//  - danh sách: .movies-grid > .movie-item-3, phân trang /page/N/ (a.next.page-numbers)
//  - tìm kiếm: /page/N/?s=q, kết quả trong .custom-search-results (cột bên phải .movie-item là "phim hot", bỏ qua)
//  - tập: .episodes-grid a (mới → cũ, đảo lại); trang tập có `var all_sources = ["https://…kkphimplayer…/index.m3u8"]`
//    → X.track/sniff lấy thẳng .m3u8, phát bằng trình phát của app (không WebView)
var G = {
 "tabs": {
  "Anime Bộ": "/anime-bo/[page/{p}/]",
  "Anime Lẻ": "/anime-le/[page/{p}/]",
  "Hoạt Hình 3D": "/hoat-hinh-3d/[page/{p}/]"
 },
 "item": ".movies-grid .movie-item-3",
 "title": "h3.movie-title a || img@alt",
 "link": "a.movie-link@href",
 "cover": "img@img",
 "next": "a.next.page-numbers",
 "search": "/[page/{p}/]?s={q}",
 "s_item": ".custom-search-results .movie-item",
 "s_title": "h3.movie-title a || img@alt",
 "genre": "a[href*='/the-loai-anime/anime-']",
 "genrePage": "/",
 "ch_list": ".episodes-grid a",
 "ch_reverse": true,
 "ch_fallback_single": "Xem phim",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .movie-poster img@img",
 "d_desc": ".content-detail || meta[property=og:description]@content || meta[name=description]@content",
 "d_genres": ".movie-info-table a[href*='/the-loai-anime/']"
};
