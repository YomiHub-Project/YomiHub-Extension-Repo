load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var q = String(key || "").trim();
  if (!q) return Response.success([], "");
  var p = C.page(page);
  var j = moyueJson(BASE_URL + "/api/v1/search?q=" + C.enc(q) + "&page=" + p + "&size=20", "tìm kiếm");
  if (!j || j.code !== 0 || !j.data) {
    return Response.error((j && j.message) || "Tìm kiếm thất bại trên moyue.app");
  }
  var list = j.data.list || [];
  var items = mapMoyueBooks(list, "番茄");
  var total = Number(j.data.total || 0);
  var hasMore = list.length >= 20 && (total === 0 || p * 20 < total);
  return Response.success(items, C.next(hasMore, p));
}
