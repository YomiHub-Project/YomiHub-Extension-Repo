load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var p = C.page(page), items = X.items(C.html(X.url(G.search, p, key), G.req), '');
  return Response.success(items, C.next(items.length >= 20, p));
}
