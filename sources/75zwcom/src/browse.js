load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('site.js');
function execute(input, page) {
  // /shuku/ = /shuku/0_0_0_1.html; số cuối là trang
  var p = parseInt(page || "1", 10) || 1, path = String(input || "/shuku/").replace(/\/shuku\/$/, "/shuku/0_0_0_1.html");
  var url = absUrl75(path.replace(/_\d+\.html$/, "_" + p + ".html"));
  var res = C.get(url);
  if (!res || !res.ok) return Response.error("HTTP " + (res ? res.status : 0) + " " + url);
  var doc = res.html();
  var els = doc.select("div.sitebox dl");
  var data = [];
  var seen = {};
  for (var i = 0; i < els.size(); i++) {
    var e = els.get(i);
    var a = e.select("h3 a, dd a[href*=xiaoshuo]").first();
    if (!a) continue;
    var link = absUrl75(a.attr("href"));
    if (!link || seen[link]) continue;
    seen[link] = true;
    var img = e.select("img").first();
    var cover = img ? absUrl75(img.attr("data-original") || img.attr("data-src") || img.attr("src")) : "";
    var authorEl = e.select("dd.book_other span").first();
    var descEl = e.select("dd.book_des").first();
    var desc = (authorEl ? authorEl.text().trim() : "");
    var sdesc = descEl ? descEl.text().replace(/\s+/g, " ").trim() : "";
    if (sdesc) desc = desc ? (desc + " — " + sdesc) : sdesc;
    data.push({
      name: (a.attr("title") || a.text() || "").trim(),
      link: link,
      cover: cover,
      description: desc,
      host: BASE_URL
    });
  }
  return Response.success(data, data.length >= 10 ? String(p + 1) : "");
}
