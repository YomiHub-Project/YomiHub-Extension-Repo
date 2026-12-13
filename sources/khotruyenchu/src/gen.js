load('config.js');
load('lib_common.js');

function execute(url, page) {
  var p = C.page(page);
  var path = String(url || "/");
  var full = ktcFix(path);
  if (p > 1) {
    full = full.replace(/\/+$/, "") + "/page/" + p + "/";
  }
  var doc = ktcDoc(full);
  var items = ktcParseCards(doc);
  var nextEl = doc.select("a.next.page-numbers, a[href*='/page/" + (p + 1) + "/']").first();
  return Response.success(items, (nextEl && items.length > 0) ? String(p + 1) : null);
}
