load('config.js');
load('lib_common.js');

function execute(key, page) {
  var p = C.page(page);
  var q = String(key || "").trim();
  if (!q) {
    var u0 = BASE_URL + "/phim/" + (p > 1 ? "page/" + p + "/" : "");
    return NP.parseCards(NP.getHtml(u0), p);
  }
  var url = BASE_URL + "/" + (p > 1 ? "page/" + p + "/" : "") + "?s=" + encodeURIComponent(q);
  var all = NP.parseCards(NP.getHtml(url), p);
  if (all && all.code === 0 && all.data && all.data.length) {
    var movies = all.data.filter(function (it) { return it && it.link && it.link.indexOf("/phim/") !== -1; });
    return Response.success(movies, all.next); // bài viết, đánh giá không phải phim nên không đưa vào kết quả
  }
  return all;
}
