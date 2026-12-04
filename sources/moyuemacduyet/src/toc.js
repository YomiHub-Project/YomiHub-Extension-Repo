load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var info = parseMoyueUrl(url);
  if (!info.bookId) return Response.error("URL sách không hợp lệ");
  var j = C.json(BASE_URL + "/api/v1/book/" + C.enc(info.bookId) + "/chapters?source=" + C.enc(info.source));
  if (!j || j.code !== 0 || !j.data) return Response.error((j && j.message) || "Không lấy được mục lục");
  var chs = j.data.chapters || [];
  var out = [];
  for (var i = 0; i < chs.length; i++) {
    var ch = chs[i];
    if (!ch) continue;
    var cid = String(ch.item_id || ch.chapter_id || ch.id || "").trim();
    if (!cid) continue;
    out.push({
      name: String(ch.title || ch.name || ("Chương " + (i + 1))).trim(),
      url: BASE_URL + "/read/" + C.enc(info.source) + ":" + C.enc(info.bookId) + "/" + C.enc(cid),
      pay: !!(ch.is_pay || ch.locked),
      host: BASE_URL
    });
  }
  return Response.success(out);
}
