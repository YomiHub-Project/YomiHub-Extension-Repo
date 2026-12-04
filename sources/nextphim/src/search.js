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
  return NP.parseCards(NP.getHtml(url), p);
}
