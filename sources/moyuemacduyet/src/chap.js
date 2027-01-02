load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var info = parseMoyueUrl(url);
  if (!info.bookId || !info.chapId) return Response.error("URL chương không hợp lệ");
  var j = moyueJson(BASE_URL + "/api/v1/chapter/" + C.enc(info.chapId) + "/content?source=" + C.enc(info.source) + "&book_id=" + C.enc(info.bookId), "tải nội dung chương");
  if (!j || j.code !== 0 || !j.data) {
    var msg = String((j && j.message) || "Không tải được nội dung chương");
    if (/访客|上限|次数|每日|quota|limit/i.test(msg)) {
      return Response.error("ĐĂNG NHẬP: Đã đạt giới hạn đọc của khách trên moyue.app (5 chương/ngày/IP). Mở nguồn bằng WebView trong ứng dụng, đăng nhập tài khoản để đọc tiếp. (Gốc: " + msg + ")");
    }
    if (/登录|登陆|未登录|VIP|会员|付费|购买/i.test(msg)) {
      return Response.error("ĐĂNG NHẬP: Chương này yêu cầu đăng nhập hoặc VIP trên moyue.app. Mở nguồn bằng WebView trong ứng dụng để đăng nhập. (Gốc: " + msg + ")");
    }
    return Response.error("Không tải được nội dung chương từ moyue.app: " + msg);
  }
  var raw = String(j.data.content || "");
  raw = raw.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\u00ad\u180e\ufeff\u034f\u061c\u3164]/g, "");
  raw = raw.replace(/【\s*广\s*告\s*】[\s\S]*?(?:https:\/\/t\.me\/moyuexiaoshuo|https:\/\/moyue\.app)[^\n<]*/g, "");
  raw = raw.replace(/<comment\b[^>]*\/?>/gi, "");
  if (!raw.trim()) {
    return Response.error("Nội dung chương trống trên moyue.app (có thể do giới hạn 5 chương/ngày/IP của khách hoặc nguồn gốc lỗi). Thử mở bằng WebView.");
  }
  if (/<p[\s>]|<div[\s>]|<br/i.test(raw)) {
    var doc = Html.parse('<div id="mc">' + raw + '</div>', url);
    var cleaned = C.cleanContent(doc.select('#mc').first());
    if (!cleaned || !String(cleaned).replace(/<[^>]+>/g, "").trim()) {
      return Response.error("Nội dung chương trống sau khi lọc quảng cáo.");
    }
    return Response.success(cleaned, String(j.data.title || ""));
  }
  return Response.success(raw.replace(/\r?\n/g, "<br>").trim(), String(j.data.title || ""));
}
