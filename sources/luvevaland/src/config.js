var BASE_URL = "https://luvevalandn2.co";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Truyện mới": "/danh-sach/moi-dang[?page={p}]",
  "Hot tuần": "/danh-sach/truyen-hot-tuan[?page={p}]",
  "Xem nhiều": "/danh-sach/truyen-nhieu-nguoi-xem[?page={p}]"
 },
 "search": "/tim-kiem?keyword={q}[&page={p}]",
 "ch_list": "td.list-chapter__name a",
 "item": ".book-vertical__item, tr.book__list-item",
 "title": ".book__lg-title a || td.book__list-name a || img@alt",
 "link": "a@href",
 "cover": "img@img",
 "pageSize": 10,
 "d_title": ".breadcrumb__container a.breadcrumb__item:last-child || h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .book__detail-image img@img",
 "d_desc": "#home",
 "d_genres": ".book__detail-text a[href*='/the-loai/']",
 "content": "#chapter-content",
 "c_title": "h1 || h2"
};

function lvOrigin(url) {
 var m = /^https?:\/\/[^\/?#]+/i.exec(String(url || BASE_URL));
 return m ? m[0] : BASE_URL;
}

function lvIsChallenge(status, body) {
 var head = String(body || "").slice(0, 20000);
 if (/cf_chl_|challenge-platform|__CF\$cv\$params|Just a moment|Attention Required|cf-turnstile|Verifying you are human|Đang kiểm tra trình duyệt/i.test(head)) return true;
 if ((status === 403 || status === 503) && head.length < 4000 && /<script[\s>]/i.test(head) && /window\.location\.href|cloudflareinsights/i.test(head)) return true;
 return false;
}

function lvErrMessage(r, url) {
 var origin = lvOrigin(url);
 if (!r || !r.status) return "KẾT NỐI: Không tới được " + origin + ". Kiểm tra mạng, DNS hoặc đổi tên miền trong cài đặt nguồn. (HTTP 0)";
 var body = "";
 try { body = r.text() || ""; } catch (e) {}
 if (lvIsChallenge(r.status, body)) {
  return "CLOUDFLARE: Trang " + origin + " đang bật bảo vệ/xác minh trình duyệt (HTTP " + r.status + "). Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.";
 }
 if ((r.status === 401 || r.status === 403) && /đăng nhập|dang-nhap|\/login|sign in|log in/i.test(body.slice(0, 200000))) {
  return "ĐĂNG NHẬP: Trang " + origin + " yêu cầu đăng nhập (HTTP " + r.status + "). Mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.";
 }
 if (r.status === 403) {
  return "BỊ CHẶN: Trang " + origin + " từ chối truy cập (HTTP 403). Có thể trang đang bảo vệ/kiểm tra trình duyệt — mở nguồn bằng WebView trong ứng dụng rồi tải lại.";
 }
 if (r.status === 429) {
  return "QUÁ NHANH: Trang " + origin + " tạm chặn vì gửi quá nhiều yêu cầu (HTTP 429). Đợi khoảng một phút rồi tải lại.";
 }
 if (r.status === 503) {
  return "MÁY CHỦ: Trang " + origin + " tạm ngừng dịch vụ (HTTP 503). Vui lòng thử lại sau.";
 }
 if (r.status >= 500) {
  return "MÁY CHỦ: Trang " + origin + " đang gặp sự cố máy chủ (HTTP " + r.status + "). Vui lòng thử lại sau.";
 }
 return "HTTP " + r.status + ": Không tải được " + url;
}

function lvInstallGuard() {
 if (typeof C !== "undefined") {
  C.cf = function (r) {
   if (!r || (r.status !== 403 && r.status !== 503 && r.status !== 429)) return false;
   var t = "";
   try { t = r.text() || ""; } catch (e) {}
   return lvIsChallenge(r.status, t);
  };
  C.check = function (r, url) {
   if (r && r.ok) {
    var okBody = "";
    try { okBody = r.text() || ""; } catch (e) {}
    if (okBody.length < 4000 && lvIsChallenge(r.status, okBody)) {
     throw new Error("CLOUDFLARE: Trang " + lvOrigin(url) + " yêu cầu xác minh trình duyệt (HTTP " + r.status + "). Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.");
    }
    return r;
   }
   throw new Error(lvErrMessage(r, url));
  };
 }
 if (typeof X !== "undefined") {
  var origListPage = X.listPage;
  X.listPage = function (pat, p, q) {
   var res = origListPage.call(X, pat, p, q);
   if (res && res.code === 0 && (!res.data || !res.data.length)) {
    var chk = C.get(X.url(pat, p, q), G.req);
    var body = "";
    try { body = chk ? (chk.text() || "") : ""; } catch (e) {}
    if (!chk || !chk.ok || lvIsChallenge(chk.status, body)) {
     return Response.error(lvErrMessage(chk, X.url(pat, p, q)));
    }
   }
   return res;
  };
 }
}
