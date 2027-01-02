load('config.js');
load('lib_common.js');

function execute(url) {
  var info = stcvChapInfo(url);
  if (!info) return Response.error("URL chương không hợp lệ: " + url);
  var versionId = info.id;
  var storyId = info.storyId;
  // Backward compatibility for bookmarks created before translate-version URLs
  if (!storyId) {
    storyId = info.id;
    try {
      var resolved = stcvResolveVersionId(storyId);
      if (resolved) versionId = resolved;
    } catch (e) {}
  }
  var apiPath = "/api/chapters/" + versionId + "/read/" + info.chapNum;
  if (storyId) apiPath += "?story_id=" + storyId;
  var j = stcvApi(apiPath);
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
