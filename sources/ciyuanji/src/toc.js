load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var pp = cyNextData(
    C.fix(url),
    function (d) { return !!(d && d.bookChapter && Array.isArray(d.bookChapter.chapterList) && d.bookChapter.chapterList.length > 0); },
    3
  );
  var bc = pp.bookChapter || {};
  var bid = bc.bookId || (pp.book && pp.book.bookId) || (/b_d_(\d+)/.exec(String(url)) || [])[1] || "";
  var list = bc.chapterList || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var ch = list[i];
    if (!ch || !ch.chapterId) continue;
    out.push({
      name: String(ch.chapterName || ("Chương " + (i + 1))).trim(),
      url: BASE_URL + "/chapter/" + bid + "_" + ch.chapterId + ".html",
      pay: String(ch.isFee) === "1" && String(ch.isBuy) !== "1",
      host: BASE_URL
    });
  }
  if (!out.length) {
    return Response.error("Không tải được mục lục từ ciyuanji.com (SSR trả rỗng hoặc truyện chưa có chương). Vui lòng thử lại.");
  }
  return Response.success(out);
}
