load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page, filters) {
  var key = String(input || '');
  var p = C.page(page);
  if (/\/truyen\/the-loai\/[a-z0-9-]+$/i.test(key)) {
    var u = key + (p > 1 ? ('?page=' + p) : '');
    var doc = C.html(u, G.req);
    var items = X.items(doc, '');
    return Response.success(items, C.next(items.length >= 20, p));
  }
  return X.browse(input, page, filters);
}
