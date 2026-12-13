load('config.js');
load('lib_common.js');

function execute(key, page) {
  var q = String(key || "").trim();
  if (!q) return Response.success([], null);
  var p = C.page(page);
  var j = stcvApi("/api/stories/search?page=" + p + "&limit=20", { keyword: q });
  var data = (j && j.data) || {};
  var items = stcvMapItems(data.items || []);
  var meta = data.metadata || null;
  var hasNext = meta && meta.current_page && meta.total_pages && meta.current_page < meta.total_pages;
  return Response.success(items, hasNext ? String(p + 1) : null);
}
