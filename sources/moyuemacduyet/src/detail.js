load('config.js');
load('lib_common.js');
load('lib_generic.js');
// For some sources (番茄, 12/2026) the book endpoint answers "success" with every
// field empty, while the discovery list still has the title, author and cover.
function fromDiscover(info) {
  try {
    var j = moyueJson(BASE_URL + "/api/v1/discover?source=" + C.enc(info.source) + "&tab=" + C.enc("小说") + "&page=1", "tra bổ sung thông tin sách");
    var books = (j && j.code === 0 && j.data && j.data.books) || [];
    for (var i = 0; i < books.length; i++) {
      if (books[i] && String(books[i].book_id) === String(info.bookId)) return books[i];
    }
  } catch (e) {}
  return null;
}
function execute(url) {
  var info = parseMoyueUrl(url);
  if (!info.bookId) return Response.error("URL sách không hợp lệ");
  var j = moyueJson(BASE_URL + "/api/v1/book/" + C.enc(info.bookId) + "?source=" + C.enc(info.source), "lấy chi tiết sách");
  if (!j || j.code !== 0 || !j.data) {
    return Response.error((j && j.message) || "Không lấy được thông tin sách từ moyue.app");
  }
  var d = j.data;
  if (!d.book_name) d = fromDiscover(info) || d;
  if (!d.book_name) {
    return Response.error("Máy chủ moyue.app trả dữ liệu sách rỗng cho nguồn " + info.source + ". Thử lại sau hoặc chọn nguồn khác.");
  }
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
