load("config.js");
function execute(input, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var q = String(input || "/stories?type=comic");
  var path;
  if (q.indexOf("/") === 0) {
    path = q + (q.indexOf("?") >= 0 ? "&" : "?") + "page=" + p;
  } else {
    path = "/stories?type=comic&genre=" + encodeURIComponent(q) + "&page=" + p;
  }
  var j = jcFetch(path);
  var rows = Array.isArray(j && j.data) ? j.data : [];
  var items = rows.map(jcItem);
  var hasNext = !!(j && j.last_page && p < j.last_page);
  return Response.success(items, hasNext ? String(p + 1) : "");
}
