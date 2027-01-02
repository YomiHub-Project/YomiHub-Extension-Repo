load('config.js');
load('lib_common.js');

function execute(url, page) {
  var p = C.page(page);
  var path = String(url || "/api/stories/?limit=20");
  var j;
  if (path.indexOf("cat:") === 0) {
    var catId = parseInt(path.slice(4), 10);
    j = stcvApi("/api/stories/search?page=" + p + "&limit=20", { category_ids: [catId] });
  } else {
    if (path.indexOf("/api/stories?") === 0) path = "/api/stories/?" + path.slice("/api/stories?".length);
    var sep = path.indexOf("?") >= 0 ? "&" : "?";
    var full = path.indexOf("/hot") >= 0 || path.indexOf("/ranking") >= 0 ? path : (path + sep + "page=" + p);
    j = stcvApi(full);
  }
  var data = (j && j.data) || {};
  var items = stcvMapItems(data.items || []);
  var meta = data.metadata || null;
  var hasNext = meta && meta.current_page && meta.total_pages && meta.current_page < meta.total_pages;
  return Response.success(items, hasNext ? String(p + 1) : null);
}
