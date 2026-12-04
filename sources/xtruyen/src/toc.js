load('config.js');
load('lib_common.js');
load('lib_madara.js');
function execute(url) {
  var doc = C.html(url), base = url.replace(/[?#].*$/, '').replace(/\/+$/, '') + '/';
  var list = [], seen = {};
  var add = function (name, href) {
    var u = C.fix(href);
    if (u && !seen[u]) { seen[u] = 1; list.push({ name: name, url: u, host: BASE_URL }); }
  };
  var xtGroups = doc.select('details.xt-chap-group');
  if (xtGroups.size()) {
    for (var xi = 0; xi < xtGroups.size(); xi++) {
      var xg = xtGroups.get(xi), xas = xg.select('ul.xt-chap-ul li a');
      if (xas.size()) {
        for (var xj = 0; xj < xas.size(); xj++) add(xas.get(xj).text().trim(), xas.get(xj).attr('href'));
        continue;
      }
      var sumTxt = xg.select('summary').text() || '';
      var xm = /(\d+)\s*-\s*(\d+)/.exec(sumTxt);
      if (xm) {
        for (var xn = parseInt(xm[1], 10), xend = parseInt(xm[2], 10); xn <= xend && xend - xn < 2000; xn++) {
          add('Chương ' + xn, base + 'chuong-' + xn + '/');
        }
      }
    }
    if (list.length) return Response.success(list);
  }
  var groups = doc.select('.listing-chapters_wrap ul.main > li.has-child');
  if (!groups.size()) {
    var els = M.chapterEls(doc, url);
    for (var i = els.size() - 1; i >= 0; i--) add(els.get(i).text().trim(), els.get(i).attr('href'));
    return Response.success(list);
  }
  for (var g = 0; g < groups.size(); g++) {
    var li = groups.get(g), as = li.select('li.wp-manga-chapter a');
    if (as.size()) { for (var j = 0; j < as.size(); j++) add(as.get(j).text().trim(), as.get(j).attr('href')); continue; }
    var m = /^(\d+)-to-(\d+)/.exec(li.attr('data-value') || '');
    if (!m) continue;
    for (var n = parseInt(m[1], 10), end = parseInt(m[2], 10); n <= end && end - n < 2000; n++) add('Chương ' + n, base + 'chuong-' + n + '/');
  }
  return Response.success(list);
}
