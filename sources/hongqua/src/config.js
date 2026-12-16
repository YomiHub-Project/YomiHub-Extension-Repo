var BASE_URL = "https://hongguoduanju.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
  "req": {
    "headers": {
      "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
    }
  },
  "tabs": {
    "Mới cập nhật": "/[?page={p}]",
    "Bảng xếp hạng": "/rank/hot-drama",
    "Phân loại": "/category"
  },
  "search": "/api/search/result?query={q}[&page={p}]",
  "ch_list": "a.pc-episode-cell-TUQIDr, a[href*=/player/]:not(.pc-hero-btn-play-pQT8cU)",
  "ch_name": "div || :self",
  "video": "video@src, source@src",
  "d_title": "h1 || meta[property=og:title]@content",
  "d_cover": "meta[property=og:image]@content || picture img@src || img.image-PWlIcn@src || img@img",
  "d_desc": "meta[name=description]@content || meta[property=og:description]@content",
  "item": "a.pc-card-vcXcvF, a.pc-scatter-card-A9ta9y, a.pc-card-DQXf3W, a[href*=/detail?series_id=]",
  "link": ":self@href",
  "title": "p[class*=title] || [class*=title] || img.image-PWlIcn@alt",
  "cover": "picture img@src || img.image-PWlIcn@src || img@img"
};
