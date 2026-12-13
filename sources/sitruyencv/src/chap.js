load('config.js');
load('lib_common.js');

function execute(url) {
  var info = stcvChapInfo(url);
  if (!info) return Response.error("URL chương không hợp lệ: " + url);
  var j = stcvApi("/api/chapters/" + info.storyId + "/read/" + info.chapNum);
  var d = j && j.data;
  if (!d) return Response.error("Không tải được nội dung chương");
  if ((d.is_vip || d.is_paid) && d.has_access === false) {
    return Response.error("ĐĂNG NHẬP: Chương VIP cần đăng nhập hoặc mua trên sitruyencv.net");
  }
  var txt = String(d.content || "").trim();
  if (!txt) return Response.error("Nội dung chương trống");
  var html = txt.indexOf("<p") >= 0 || txt.indexOf("<br") >= 0
    ? txt
    : ("<p>" + txt.split(/\r?\n\r?\n+/).map(function(p) { return stcvEsc(p.trim()).replace(/\r?\n/g, "<br>"); }).filter(Boolean).join("</p><p>") + "</p>");
  return Response.success(C.cleanContent(html));
}
