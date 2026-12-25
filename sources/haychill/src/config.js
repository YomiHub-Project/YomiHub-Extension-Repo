var BASE_URL = "https://phimhaychillb.top";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "genre": "ul.sub-menu a[href*='/phim-'], ul.sub-menu a[href*='/page-phim-']",
 "tabs": {
  "Phim lẻ hay": "/phim-le-hay/[page/{p}/]",
  "Mới cập nhật": "/[page/{p}/]",
  "Hoạt hình": "/phim-hoat-hinh-hay/[page/{p}/]"
 },
 "search": "/?s={q}[&paged={p}]",
 "item": "#main-content article.post-item, .main-content .blog-items-control article.post-item",
 "title": "a.blog-img@title || h3 a || a@title",
 "link": "a.blog-img@href || a@href",
 "cover": "img.blog-picture@data-src || img.blog-picture@src || img@data-src || img@src",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@data-src",
 "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
 "ch_list": "div.series-listing a.series-item, a[href*=video_index=]",
 "ch_fallback_single": "Xem phim"
};
