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
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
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
  "item": "a[href*='/detail?series_id=']:has(img)",
  "link": ":self@href",
  "title": "picture img@alt || p[class*=title] || [class*=title]",
  "cover": "picture img@src || img@img"
};
