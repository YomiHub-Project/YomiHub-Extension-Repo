load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var info = parseMoyueUrl(url);
  if (!info.bookId || !info.chapId) return Response.error("URL chương không hợp lệ");
  var j = C.json(BASE_URL + "/api/v1/chapter/" + C.enc(info.chapId) + "/content?source=" + C.enc(info.source) + "&book_id=" + C.enc(info.bookId));
  if (!j || j.code !== 0 || !j.data) {
    var msg = String((j && j.message) || "Không tải được nội dung chương");
    if (/登录|登陆|VIP专属|访客阅读已达上限/i.test(msg)) {
      return Response.error("ĐĂNG NHẬP: " + msg);
    }
    return Response.error(msg);
  }
  var raw = String(j.data.content || "");
  raw = raw.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\u00ad\u180e\ufeff\u034f\u061c\u3164]/g, "");
  raw = raw.replace(/【\s*广\s*告\s*】[\s\S]*?(?:https:\/\/t\.me\/moyuexiaoshuo|https:\/\/moyue\.app)[^\n<]*/g, "");
  raw = raw.replace(/<comment\b[^>]*\/?>/gi, "");
  if (/<p[\s>]|<div[\s>]|<br/i.test(raw)) {
    var doc = Html.parse('<div id="mc">' + raw + '</div>', url);
    return Response.success(C.cleanContent(doc.select('#mc').first()), String(j.data.title || ""));
  }
  return Response.success(raw.replace(/\r?\n/g, "<br>").trim(), String(j.data.title || ""));
}
