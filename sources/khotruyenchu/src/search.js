load('config.js');
load('lib_common.js');

function execute(key, page) {
  var q = String(key || "").trim();
  if (!q) return Response.success([], null);
  var p = C.page(page);
  var url = p <= 1
    ? (BASE_URL + "/?s=" + encodeURIComponent(q))
    : (BASE_URL + "/?s=" + encodeURIComponent(q) + "&paged=" + p);
  var doc = ktcDoc(url);
  var items = ktcParseCards(doc);
  var nextEl = doc.select("a.next.page-numbers, a[href*='paged=" + (p + 1) + "'], a[href*='/page/" + (p + 1) + "/']").first();
  return Response.success(items, (nextEl && items.length > 0) ? String(p + 1) : null);
}
