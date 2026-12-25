load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(key, page) {
  if (C.isUrl(key)) {
    var u = C.fix(key);
    var p0 = C.page(page);
    var doc0 = C.html(X.url(u + (u.indexOf('?') > 0 ? '&' : '?') + 'page={p}', p0, ''), G.req);
    var items0 = X.items(doc0, '');
    var more0 = doc0.select("li.page-item:not(.disabled) button[onclick*=\"applyFilter('page', " + (p0 + 1) + ")\"]").size() > 0;
    return Response.success(items0, C.next(more0 && items0.length > 0, p0));
  }
  var p = C.page(page);
  var url = X.url(G.search, p, key);
  var doc = C.html(url, G.req);
  var items = X.items(doc, 's_');
  var more = doc.select("li.page-item:not(.disabled) button[onclick*=\"applyFilter('page', " + (p + 1) + ")\"]").size() > 0;
  return Response.success(items, C.next(more && items.length > 0, p));
}
