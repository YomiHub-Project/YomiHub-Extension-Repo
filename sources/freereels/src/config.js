var BASE_URL = "https://free-reels.com";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
 "tabs": {
  "Shorts (Video ngắn)": "/[?page={p}]",
    "Mới cập nhật": "/[?page={p}]"
 },
 "search": "/tim-kiem?keyword={q}[&page={p}]",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]"
};
// 0.1.4: hiện lý do khi trang không trả danh sách nào
var NO_LIST = "FreeReels chỉ trả dữ liệu cho ứng dụng của họ (API cần chữ ký), tiện ích không đọc được danh sách. Mở bằng WebView.";
function orWhy(r) { return r && r.data && r.data.length ? r : Response.error(NO_LIST); }
