load('config.js');
load('lib_common.js');

function execute(input, page) {
  var p = C.page(page);
  var raw = String(input || "phim/?sort=diem");
  var idx = raw.indexOf("?");
  var pathPart = (idx >= 0 ? raw.slice(0, idx) : raw).replace(/^\/+|\/+$/g, "");
  var qPart = idx >= 0 ? raw.slice(idx + 1) : "";
  var url = BASE_URL + "/" + pathPart + "/" + (p > 1 ? "page/" + p + "/" : "") + (qPart ? "?" + qPart : "");
  return NP.parseCards(NP.getHtml(url), p);
}
