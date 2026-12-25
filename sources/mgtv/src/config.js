var BASE_URL = "https://glb.m.mgtv.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[?page={p}]"
 },
 "search": "/tim-kiem?keyword={q}[&page={p}]",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]"
};
// 0.1.4: hiện lý do khi trang không trả danh sách nào
var NO_LIST = "MGTV chỉ phát qua ứng dụng/trang chính thức: luồng phát cần chữ ký và DRM nên tiện ích không đọc được. Mở bằng WebView.";
function orWhy(r) { return r && r.data && r.data.length ? r : Response.error(NO_LIST); }
