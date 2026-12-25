load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var p = C.page(page);
  var tpl = G.tabs[input] || (String(input || "").indexOf("/l_c_") === 0 ? String(input) : "/l_c_0_0_0_0_{p}.html");
  var pp = cyNextData(BASE_URL + tpl.replace("{p}", String(p)));
  var ld = pp.libraryListData || {};
  var items = cyMapBooks(ld.list || []);
  var total = Number(ld.totalCount || 0);
  var ps = Number(pp.pageSize || 10);
  return Response.success(items, C.next(items.length >= ps && (total === 0 || p * ps < total), p));
}
