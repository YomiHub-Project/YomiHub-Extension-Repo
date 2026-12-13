load('config.js');
load('lib_common.js');

function execute(url) {
  var doc = ktcDoc(url);
  var titleEl = doc.select("h1.truyen-title, h1").first();
  var name = titleEl ? titleEl.text().replace(/\s+/g, " ").trim() : "";
  if (!name) name = (doc.select("meta[property='og:title']").attr("content") || "").trim();
  if (!name) return Response.error("Không tìm thấy truyện");

  var imgEl = doc.select(".truyen-cover img, img.attachment-post-thumbnail").first();
  var cover = imgEl ? ktcFix(C.img(imgEl)) : ktcFix(doc.select("meta[property='og:image']").attr("content") || "");

  var auEl = doc.select(".truyen-meta a[href*='/tac-gia/']").first();
  var author = auEl ? auEl.text().replace(/\s+/g, " ").trim() : "";

  var genres = [];
  var gNames = [];
  var gLinks = doc.select(".truyen-meta a[href*='/the-loai/']");
  for (var i = 0; i < gLinks.size(); i++) {
    var g = gLinks.get(i);
    var gt = g.text().replace(/\s+/g, " ").trim();
    var gh = ktcFix(g.attr("href"));
    if (gt) {
      gNames.push(gt);
      if (gh) genres.push({ title: gt, input: gh, script: "gen.js" });
    }
  }

  var metaText = (doc.select(".truyen-meta").text() || "").toLowerCase();
  var ongoing = metaText.indexOf("hoàn thành") < 0 && metaText.indexOf("full") < 0;
  var descEl = doc.select(".truyen-desc").first();
  var desc = descEl ? descEl.html() : (doc.select("meta[name='description']").attr("content") || "");

  var detail = [];
  if (author) detail.push("Tác giả: " + author);
  if (gNames.length) detail.push("Thể loại: " + gNames.join(", "));
  detail.push("Tình trạng: " + (ongoing ? "Đang ra" : "Hoàn thành"));

  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    detail: detail.join("<br>"),
    ongoing: ongoing,
    genres: genres,
    host: BASE_URL
  });
}
