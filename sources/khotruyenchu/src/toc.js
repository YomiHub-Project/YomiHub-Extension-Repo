load('config.js');
load('lib_common.js');

function execute(url) {
  var baseUrl = ktcFix(url).replace(/\/+$/, "");
  var doc = ktcDoc(baseUrl + "/");
  var list = [];
  var seen = {};

  function collect(d) {
    var items = d.select("ul.chapter-list li.chapter-item a, .chapter-list a");
    for (var i = 0; i < items.size(); i++) {
      var a = items.get(i);
      var href = ktcFix(a.attr("href"));
      var name = a.text().replace(/\s+/g, " ").trim();
      if (!href || !name || seen[href]) continue;
      seen[href] = true;
      list.push({ name: name, url: href, host: BASE_URL });
    }
  }

  collect(doc);

  var maxPage = 1;
  var navEl = doc.select("nav.ct-pagination[data-max], .pagination[data-max]").first();
  if (navEl) {
    var dm = parseInt(navEl.attr("data-max") || "", 10);
    if (dm > maxPage && dm < 1000) maxPage = dm;
  }
  var pLinks = doc.select(".pagination a.page-numbers, nav a[href*='/page/']");
  for (var i = 0; i < pLinks.size(); i++) {
    var m = /\/page\/(\d+)\/?/.exec(pLinks.get(i).attr("href") || "");
    if (m) {
      var num = parseInt(m[1], 10);
      if (num > maxPage && num < 1000) maxPage = num;
    }
  }
  if (maxPage > 30) maxPage = 30;
  for (var p = 2; p <= maxPage; p++) {
    try {
      var pDoc = ktcDoc(baseUrl + "/page/" + p + "/");
      collect(pDoc);
    } catch (e) { break; }
  }

  return Response.success(list);
}
