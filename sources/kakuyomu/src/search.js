load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(key, page) {
  var p = C.page(page);
  var pat = C.isUrl(key)
    ? (C.fix(key) + (String(key).indexOf('?') > 0 ? '&' : '?') + 'page={p}')
    : G.search;
  var doc = C.html(X.url(pat, p, C.isUrl(key) ? '' : key), G.req);
  var items = X.items(doc, C.isUrl(key) ? '' : 's_');
  var hasNext = doc.select("a[href*='page=" + (p + 1) + "']").size() > 0;
  return Response.success(items, C.next(hasNext && items.length > 0, p));
}
