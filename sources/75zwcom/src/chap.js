load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('site.js');
function execute(url) {
  var target = absUrl75(url);
  var res = C.get(target);
  if (!res || !res.ok) return Response.error("HTTP " + (res ? res.status : 0) + " " + target);
  var doc = res.html();
  var h1 = doc.select("h1").first();
  var title = h1 ? h1.text().trim() : "";
  var el = doc.select("#content, div.content").first();
  if (!el) return Response.error("Không tìm thấy nội dung chương");
  el.select("script, style, ins, iframe, .ad, .ads").remove();
  var txt = el.html() || "";
  txt = txt.replace(/<p[^>]*>[^<]*(?:看书不迷路|备用域名|请大家收藏|起舞中文更新速度|75zw\.org|75biquge\.com)[^<]*<\/p>/gi, "");
  txt = txt.replace(/&nbsp;/gi, " ").trim();
  return Response.success(txt, title);
}
