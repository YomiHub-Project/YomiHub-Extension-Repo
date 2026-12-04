load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var p = C.page(page);
  var pp = cyNextData(BASE_URL + "/search/" + C.enc(key) + "_" + p + ".html");
  var items = cyMapBooks(pp.list || []);
  var total = Number(pp.totalCount || 0);
  var ps = Number(pp.pageSize || 10);
  return Response.success(items, C.next(items.length >= ps && (total === 0 || p * ps < total), p));
}
