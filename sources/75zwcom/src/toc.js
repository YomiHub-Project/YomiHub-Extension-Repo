load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('site.js');
function execute(url) {
  var id = parseBookId75(url);
  var tocUrl = id ? (BASE_URL + "/" + id + "/") : absUrl75(url);
  var res = C.get(tocUrl);
  if (!res || !res.ok) return Response.error("HTTP " + (res ? res.status : 0) + " " + tocUrl);
  var html = res.text();
  // On www.75zw.org, #list dl contains two <dt> blocks:
  // first block = recent chapters (newest first), second block = full chapter list in order.
  var listMatch = html.match(/<div[^>]*id=["']list["'][^>]*>([\s\S]*?)<\/div>/i);
  var block = listMatch ? listMatch[1] : html;
  var parts = block.split(/<dt[^>]*>/i);
  var chosen = parts.length > 2 ? parts.slice(2).join("") : block;
  var doc = Html.parse(chosen, tocUrl);
  var els = doc.select("dd a, a[href*='/" + id + "/']");
  var data = [];
  var seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = absUrl75(a.attr("href"));
    if (!href || !/\/\d+\/\d+\.html$/i.test(href) || seen[href]) continue;
    seen[href] = true;
    var name = a.text().trim();
    if (!name) continue;
    data.push({ name: name, url: href, host: BASE_URL });
  }
  return Response.success(data);
}
