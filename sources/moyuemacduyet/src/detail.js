load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var info = parseMoyueUrl(url);
  if (!info.bookId) return Response.error("URL sách không hợp lệ");
  var j = C.json(BASE_URL + "/api/v1/book/" + C.enc(info.bookId) + "?source=" + C.enc(info.source));
  if (!j || j.code !== 0 || !j.data) return Response.error((j && j.message) || "Không lấy được thông tin sách");
  var d = j.data;
  var genres = [];
  if (d.category) {
    var cats = String(d.category).split(/[,，、]/);
    for (var i = 0; i < cats.length; i++) {
      var t = cats[i].trim();
      if (t) genres.push({ title: t });
    }
  }
  var status = String(d.status || "").trim();
  return Response.success({
    name: String(d.book_name || "").trim(),
    cover: String(d.thumb_url || d.cover || "").trim(),
    author: String(d.author || "").trim(),
    description: String(d.abstract || "").trim(),
    detail: [status ? "Trạng thái: " + status : "", d.source ? "Nguồn: " + d.source : ""].filter(Boolean).join(" | "),
    ongoing: C.ongoing(status),
    genres: genres,
    host: BASE_URL
  });
}
