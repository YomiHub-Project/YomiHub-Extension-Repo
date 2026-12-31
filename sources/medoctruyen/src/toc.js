load('config.js');
load('lib_common.js');
function execute(url) {
  var els = C.html(url).select("ol li a[href*='/chuong/'], ul li a[href*='/chuong/']"), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var href = String(els.get(i).attr('href') || ''), s = els.get(i).select('span.truncate').first();
    if (!href || seen[href]) continue;
    seen[href] = 1;
    out.push({ name: String((s || els.get(i)).text() || '').trim(), url: C.fix(href), host: BASE_URL });
  }
  return Response.success(out);
}
