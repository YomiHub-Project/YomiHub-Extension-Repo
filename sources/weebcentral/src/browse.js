load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var pat = (G.tabs && G.tabs[input]) || input;
  var n = C.page(page);
  if (pat && pat.indexOf('/search/data?') >= 0) {
    var base = C.fix(pat).replace(/([?&])offset=\d+/g, '$1').replace(/([?&])limit=\d+/g, '$1').replace(/[?&]+$/, '').replace(/\?&/, '?').replace(/&&+/g, '&');
    var url = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'limit=32&offset=' + ((n - 1) * 32);
    var doc = C.html(url, G.req);
    var items = X.items(doc, 's_');
    var hasMore = doc.select('button[hx-get*="offset="], a[hx-get*="offset="]').size() > 0 && items.length > 0;
    return Response.success(items, C.next(hasMore, n));
  }
  return X.browse(input, page);
}
