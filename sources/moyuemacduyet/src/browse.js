load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var src = G.tabs[input] || input || "番茄";
  var p = C.page(page);
  var j = C.json(BASE_URL + "/api/v1/discover?source=" + C.enc(src) + "&tab=" + C.enc("小说") + "&page=" + p);
  if (!j || j.code !== 0 || !j.data) return Response.error((j && j.message) || "Không tải được danh sách");
  var items = mapMoyueBooks(j.data.books || [], src);
  var canPaginate = src !== "番茄" && src !== "得间阅读" && items.length >= 24;
  return Response.success(items, canPaginate ? C.next(true, p) : "");
}
