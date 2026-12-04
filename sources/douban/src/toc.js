load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = String(url || "");
  if (u.indexOf("/reader/essay/") >= 0) {
    return Response.success([{
      name: "Toàn văn (Miễn phí)",
      url: C.fix(u),
      pay: false,
      host: BASE_URL
    }]);
  }
  var doc = C.html(u, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36" } });
  var links = doc.select("a[href*='/reader/ebook/'], a[href*='/reader/chapter/']");
  var seen = {};
  var out = [];
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var href = C.fix(a.attr("href") || "");
    if (!href || seen[href]) continue;
    seen[href] = true;
    var title = a.text().replace(/\s+/g, " ").trim() || ("Chương " + (out.length + 1));
    var isSample = out.length === 0;
    out.push({
      name: isSample ? (title + " (Đọc thử miễn phí)") : title,
      url: href,
      pay: !isSample,
      host: BASE_URL
    });
  }
  return Response.success(out);
}
