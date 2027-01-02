load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var q = String(key || "").trim();
  if (!q) return Response.success([], "");
  var p = C.page(page);
  var pp = cyNextData(
    BASE_URL + "/search/" + C.enc(q) + "_" + p + ".html",
    function (d) {
      if (!d || !Array.isArray(d.list)) return false;
      if (p === 1 && !d.list.length && Number(d.totalCount || 0) === 0) return false;
      return true;
    },
    3
  );
  if (!Array.isArray(pp.list)) {
    return Response.error("Tìm kiếm ciyuanji.com bị lỗi dữ liệu (SSR không trả danh sách sau 3 lần thử). Vui lòng thử lại.");
  }
  var items = cyMapBooks(pp.list);
  var total = Number(pp.totalCount || 0);
  var ps = Number(pp.pageSize || 10);
  return Response.success(items, C.next(items.length >= ps && (total === 0 || p * ps < total), p));
}
