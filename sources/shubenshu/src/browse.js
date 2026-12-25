load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var p = C.page(page);
  var pat = String((G.tabs && G.tabs[input]) || input || '/');
  if (p > 1 && /\/list_(\d+)\/?$/i.test(pat)) {
    pat = pat.replace(/\/list_(\d+)\/?$/i, '/list_$1_' + p + '/');
    var doc = C.html(C.fix(pat), G.req);
    var items = X.items(doc, '');
    var hasNext = doc.select("a[href*='_"+ (p + 1) +"/']").size() > 0 || items.length >= 20;
    return Response.success(items, C.next(hasNext && items.length > 0, p));
  }
  return X.listPage(pat, p, '');
}
