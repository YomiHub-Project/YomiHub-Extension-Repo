load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var pp = cyNextData(
    C.fix(url),
    function (d) { return !!(d && d.book && d.book.bookName); },
    3
  );
  var b = pp.book || {};
  if (!b.bookName) {
    return Response.error("Không tải được thông tin truyện từ ciyuanji.com (SSR trả rỗng). Vui lòng thử lại.");
  }
  var genres = [];
  if (b.firstClassifyName) genres.push({ title: String(b.firstClassifyName).trim() });
  if (b.secondClassifyName) genres.push({ title: String(b.secondClassifyName).trim() });
  var status = String(b.endState) === "1" ? "Đã hoàn thành" : "Đang ra";
  return Response.success({
    name: String(b.bookName || "").trim(),
    cover: String(b.imgUrl || b.blurryImgUrl || "").trim(),
    author: String(b.authorName || "").trim(),
    description: String(b.notes || "").trim(),
    detail: "Trạng thái: " + status,
    ongoing: String(b.endState) !== "1",
    genres: genres,
    host: BASE_URL
  });
}
