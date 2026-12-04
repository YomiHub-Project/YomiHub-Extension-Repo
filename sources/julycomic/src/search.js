load("config.js");
function execute(key, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var q = String(key || "").trim();
  var path = "/stories?type=comic&page=" + p + (q ? "&q=" + encodeURIComponent(q) : "");
  var j = jcFetch(path);
  var rows = Array.isArray(j && j.data) ? j.data : [];
  var items = rows.map(jcItem);
  var hasNext = !!(j && j.last_page && p < j.last_page);
  return Response.success(items, hasNext ? String(p + 1) : "");
}
