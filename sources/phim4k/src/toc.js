load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var u = p4kFixUrl(url);
  var doc = C.html(u, G.req);
  var els = doc.select("a[href*='/xem-phim/']");
  var out = [];
  var seen = {};
  var i;
  for (i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = String(a.attr('href') || '').trim();
    if (!href) continue;
    var label = String(a.text() || '').replace(/\u25b6/g, '').replace(/\s+/g, ' ').trim();
    if (!label || /chiếu phát|xem tiếp|sắp xếp|tập tiếp|tập trước/i.test(label)) continue;
    var full = p4kFixUrl(href).replace(/&amp;/g, '&');
    var tapMatch = /[?&]tap=([^&#]+)/i.exec(full);
    var key = tapMatch ? tapMatch[1].toLowerCase() : full;
    if (seen[key]) continue;
    seen[key] = 1;
    out.push({ name: label, url: full, host: BASE_URL });
  }
  if (!out.length) return X.toc(u);
  return Response.success(out);
}
