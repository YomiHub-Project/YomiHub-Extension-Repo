load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var doc = C.html(BASE_URL + '/', G.req);
  var out = [], seen = {};
  doc.select("a[href*='/the-loai/']").forEach(function (a) {
    var title = String(a.text() || '').replace(/\s+/g, ' ').trim();
    var href = C.fix(a.attr('href'));
    if (!title || !href || seen[href] || title.length > 40) return;
    if (/^#/.test(String(a.attr('href') || ''))) return;
    if (/^(thể loại|t\. l|all|tất cả)$/i.test(title) || /\/the-loai\/?$/i.test(href)) return;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'search.js' });
  });
  return Response.success(out);
}
