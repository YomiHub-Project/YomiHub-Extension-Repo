load('config.js');
load('lib_common.js');
load('lib_generic.js');
function collectImgs(doc, out) {
  var imgs = doc.select(G.pages || '.entry img');
  for (var i = 0; i < imgs.size(); i++) {
    var imgEl = imgs.get(i);
    var s = C.img(imgEl);
    if (!s || !/^https?:\/\//i.test(s)) continue;
    if (/dlp\d*\.gif|\/img\/logo/i.test(s)) continue;
    if (C.isAdBannerImg && C.isAdBannerImg(s)) continue;
    if (out.indexOf(s) < 0) out.push(s);
  }
}
function execute(url) {
  var startUrl = C.fix(url);
  var out = [];
  var doc1 = C.html(startUrl, G.req);
  collectImgs(doc1, out);
  // Collect all unique pagination links (avoid :last-child skipping page 2!)
  var extra = [], seen = {};
  seen[startUrl.replace(/\/+$/, '')] = 1;
  var links = doc1.select('.page-link a.post-page-numbers');
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var href = C.fix(a.attr('href'));
    if (!href) continue;
    var norm = href.replace(/\/+$/, '');
    if (seen[norm]) continue;
    seen[norm] = 1;
    var num = parseInt(String(a.text() || '').replace(/\D+/g, ''), 10) || (i + 2);
    extra.push({ num: num, url: href });
  }
  extra.sort(function (x, y) { return x.num - y.num; });
  for (var j = 0; j < extra.length && j < (G.pages_max || 40); j++) {
    var docN = C.html(extra[j].url, G.req);
    collectImgs(docN, out);
  }
  return Response.success(out);
}
