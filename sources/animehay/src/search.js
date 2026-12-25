load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var q = String(key || '').trim(), p = C.page(page);
  if (!q) return Response.success([]);
  var r = apiSearch(q, p);
  return Response.success(r.list.filter(function (m) { return m && m.slug; }).map(movieItem), C.next(r.more, p));
}
