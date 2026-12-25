load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var detailUrl = C.fix(url);
  var res = C.check(C.get(detailUrl, G.req), detailUrl);
  var doc = Html.parse(res.text() || '', detailUrl);
  var els = doc.select("a[aria-label^='Đọc chương']");
  if (!els || !els.size()) return X.toc(url);
  var out = [], seen = {};
  for (var i = els.size() - 1; i >= 0; i--) {
    var a = els.get(i);
    var href = C.fix(a.attr('href'));
    if (!href || seen[href]) continue;
    seen[href] = 1;
    var span = a.select('span').first();
    var name = span ? String(span.text() || '').replace(/\s+/g, ' ').trim() : '';
    if (!name) name = String(a.attr('aria-label') || a.text() || '').replace(/^Đọc\s+/i, '').replace(/\s+/g, ' ').trim();
    if (!name) name = 'Chương ' + (out.length + 1);
    out.push({ name: name, url: href, host: BASE_URL });
  }
  if (out.length) return Response.success(out);
  return X.toc(url);
}
