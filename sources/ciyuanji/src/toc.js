load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var pp = cyNextData(C.fix(url));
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
      pay: ch.isFee === "1" && ch.isBuy !== "1",
      host: BASE_URL
    });
  }
  return Response.success(out);
}
