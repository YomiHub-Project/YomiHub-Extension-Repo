load('config.js');
load('lib_common.js');

function execute() {
  var out = [];
  var seen = {};
  try {
    var doc = ktcDoc("/");
    var links = doc.select("a[href*='/the-loai/']");
    for (var i = 0; i < links.size(); i++) {
      var a = links.get(i);
      var href = ktcFix(a.attr("href"));
      var title = (a.text() || "").replace(/\s+/g, " ").trim();
      if (!href || !title || seen[href]) continue;
      seen[href] = true;
      out.push({ title: title, input: href, script: "gen.js" });
    }
  } catch (e) {}
  if (out.length === 0) {
    var known = [
      { title: "Huyền Huyễn - Tiên Hiệp", path: "/huyen-huyen-tien-hiep/" },
      { title: "Đô Thị", path: "/do-thi/" },
      { title: "Hệ Thống", path: "/he-thong/" },
      { title: "Dã Sử", path: "/da-su/" },
      { title: "Ngôn Tình", path: "/ngon-tinh/" },
      { title: "Võng Du", path: "/vong-du/" }
    ];
    for (var j = 0; j < known.length; j++) {
      out.push({ title: known[j].title, input: ktcFix(known[j].path), script: "gen.js" });
    }
  }
  return Response.success(out);
}
