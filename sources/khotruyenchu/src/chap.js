load('config.js');
load('lib_common.js');

function execute(url) {
  var doc = ktcDoc(url);
  var el = doc.select(".entry-content").first();
  if (!el) return Response.error("Không tìm thấy nội dung chương");
  el.select(".chapter-end, .reading-tools-bar, script, style, iframe, ins, .ads").remove();
  var html = C.cleanContent(el.html());
  if (!html) return Response.error("Nội dung chương trống");
  return Response.success(html);
}
