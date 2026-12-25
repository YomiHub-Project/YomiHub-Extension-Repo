load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var pat = (G.tabs && G.tabs[input]) || input;
  var p = C.page(page);
  var url = X.url(pat, p, '');
  var doc = C.html(url, G.req);
  var items = X.items(doc, '');
  if (!items.length && G.s_item) {
    items = X.items(doc, 's_');
  }
  var more = items.length >= (G.pageSize || 10);
  if (p === 1 && /\/booklists\/(?:rank|update|newrelease|finish|\d+)\/?$/.test(url.replace(/^https?:\/\/[^/]+/, ''))) {
    more = items.length >= 10;
  }
  return Response.success(items, C.next(more && items.length > 0, p));
}
