load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Trang: /danh-sach/phim-bo/2. HTML không có nút trang nên còn đủ 20 phim nghĩa là còn trang sau.
function execute(input, page) {
  var p = C.page(page), items = X.items(C.html(X.url((G.tabs && G.tabs[input]) || input, p, ''), G.req), '');
  return Response.success(items, C.next(items.length >= 20, p));
}
