load('config.js');
load('lib_common.js');

function execute() {
  var doc = ktcDoc("/");
  var out = [];
  var seen = {};
  var links = doc.select("a[href*='/the-loai/']");
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var href = ktcFix(a.attr("href"));
    var title = (a.text() || "").replace(/\s+/g, " ").trim();
    if (!href || !title || seen[href]) continue;
    seen[href] = true;
    out.push({ title: title, input: href, script: "gen.js" });
  }
  return Response.success(out);
}
