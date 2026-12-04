load("config.js");
function execute(url) {
  var m = /\/story\/([^/?#]+)\/([^/?#]+)/i.exec(String(url || ""));
  if (!m) return Response.error("Không tìm thấy mã chương");
  var j = jcFetch("/stories/" + encodeURIComponent(m[1]) + "/chapters/" + encodeURIComponent(m[2]));
  var d = j && j.data;
  if (!d) return Response.error("Không tải được chương");
  var raw = String(d.content || "").trim();
  if (!raw) return Response.error("Chương chưa có nội dung ảnh");
  var parts = raw.split(",");
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var u = String(parts[i] || "").trim();
    if (/^https?:\/\//i.test(u)) out.push(u);
  }
  if (!out.length) return Response.error("Không có ảnh trong chương");
  return Response.success(out);
}
