var BASE_URL = "https://v5.langge.uk";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/[?page={p}]"
 },
 "search": "/tim-kiem?keyword={q}[&page={p}]",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]"
};

function lgOrigin(url) {
 var m = /^https?:\/\/[^\/?#]+/i.exec(String(url || BASE_URL));
 return m ? m[0] : BASE_URL;
}

function lgIsLoginBody(body, finalUrl) {
 var head = String(body || "").slice(0, 60000);
 if (/大灰狼认证中心/.test(head)) return true;
 if (/id\s*=\s*["']loginForm["']/i.test(head) && /id\s*=\s*["'](?:loginEmail|registerForm|recoverForm)["']/i.test(head)) return true;
 if (/\/(?:login|signin|auth)(?:[\/?#]|$)/i.test(String(finalUrl || ""))) return true;
 return false;
}

function lgLoginMsg(url) {
 return "ĐĂNG NHẬP: Trang " + lgOrigin(url) + " đã chuyển thành trang đăng nhập (\"大灰狼认证中心\"). Mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.";
}

function lgIsChallenge(status, body) {
 var head = String(body || "").slice(0, 20000);
 return /cf_chl_|challenge-platform|__CF\$cv\$params|Just a moment|Attention Required|cf-turnstile|Verifying you are human|Đang kiểm tra trình duyệt/i.test(head);
}

function lgErrMessage(r, url) {
 var origin = lgOrigin(url);
 if (!r || !r.status) return "KẾT NỐI: Không tới được " + origin + ". Kiểm tra mạng, DNS hoặc đổi tên miền trong cài đặt nguồn. (HTTP 0)";
 var body = "";
 try { body = r.text() || ""; } catch (e) {}
 if (lgIsChallenge(r.status, body)) {
  return "CLOUDFLARE: Trang " + origin + " đang yêu cầu xác minh trình duyệt (HTTP " + r.status + "). Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.";
 }
 if (lgIsLoginBody(body, r.url || url)) return lgLoginMsg(url);
 if ((r.status === 401 || r.status === 403) && /đăng nhập|登录|sign in|log in/i.test(body.slice(0, 100000))) {
  return "ĐĂNG NHẬP: Trang " + origin + " yêu cầu đăng nhập (HTTP " + r.status + "). Mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.";
 }
 if (r.status === 429) return "QUÁ NHANH: Trang " + origin + " tạm chặn vì gửi quá nhiều yêu cầu (HTTP 429). Đợi khoảng một phút rồi tải lại.";
 if (r.status === 502) return "MÁY CHỦ: Trang " + origin + " trả lỗi cổng (HTTP 502 Bad Gateway). Vui lòng thử lại sau.";
 if (r.status === 503) return "MÁY CHỦ: Trang " + origin + " tạm ngừng dịch vụ (HTTP 503). Vui lòng thử lại sau.";
 if (r.status >= 500) return "MÁY CHỦ: Trang " + origin + " đang gặp sự cố máy chủ (HTTP " + r.status + "). Vui lòng thử lại sau.";
 return "HTTP " + r.status + ": Không tải được " + url;
}

function lgInstallGuard() {
 if (typeof C !== "undefined") {
  C.cf = function (r) {
   if (!r || (r.status !== 403 && r.status !== 503 && r.status !== 429)) return false;
   var t = "";
   try { t = r.text() || ""; } catch (e) {}
   return lgIsChallenge(r.status, t);
  };
  C.check = function (r, url) {
   if (r && r.ok) {
    var body = "";
    try { body = r.text() || ""; } catch (e) {}
    if (lgIsLoginBody(body, r.url || url)) throw new Error(lgLoginMsg(url));
    if (body.length < 4000 && lgIsChallenge(r.status, body)) {
     throw new Error("CLOUDFLARE: Trang " + lgOrigin(url) + " yêu cầu xác minh trình duyệt (HTTP " + r.status + "). Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.");
    }
    return r;
   }
   throw new Error(lgErrMessage(r, url));
  };
 }
}
