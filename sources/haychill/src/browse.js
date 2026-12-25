load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Mục thể loại chỉ có một trang (trang web nạp thêm bằng nút bấm).
function execute(input, page) {
  if (/^https?:/.test(input)) return Response.success(C.page(page) > 1 ? [] : X.items(C.html(input, G.req), ''));
  return X.browse(input, page);
}
