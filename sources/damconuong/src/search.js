load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var p = C.page(page);
  var u = BASE_URL + '/tim-kiem?filter%5Bname%5D=' + C.enc(q) + (p > 1 ? '&page=' + p : '');
  var res = X.search(u, 1);
  if (res && res.code === 0) {
    var rows = res.data || [];
    return Response.success(rows, C.next(rows.length >= (G.pageSize || 20), p));
  }
  return res;
}
