load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('site.js');
function execute(url) {
  var id = parseBookId75(url);
  var target = id ? (BASE_URL + "/xiaoshuo" + id + ".html") : absUrl75(url);
  var res = C.get(target);
  if (!res || !res.ok) return Response.error("HTTP " + (res ? res.status : 0) + " " + target);
  var doc = res.html();
  var h1 = doc.select("h1").first();
  var name = h1 ? h1.text().trim() : "";
  if (!name) {
    var ogTitle = doc.select("meta[property=og:title]").first();
    name = ogTitle ? String(ogTitle.attr("content") || "").replace(/《|》/g, "").split(" - ")[0].trim() : "";
  }
  var ogAuthor = doc.select("meta[property=og:novel:author]").first();
  var author = ogAuthor ? String(ogAuthor.attr("content") || "").trim() : "";
  var ogImg = doc.select("meta[property=og:image]").first();
  var cover = ogImg ? absUrl75(ogImg.attr("content")) : "";
  var ogDesc = doc.select("meta[property=og:description]").first();
  var desc = ogDesc ? String(ogDesc.attr("content") || "").trim() : "";
  var ogCat = doc.select("meta[property=og:novel:category]").first();
  var genres = [];
  if (ogCat) {
    var cn = String(ogCat.attr("content") || "").trim();
    if (cn) genres.push({ title: cn, input: "/shuku/", script: "browse.js" });
  }
  var ogStatus = doc.select("meta[property=og:novel:status]").first();
  var status = ogStatus ? String(ogStatus.attr("content") || "").trim() : "";
  var ongoing = !/完结|完本|已完/.test(status);
  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    genres: genres,
    ongoing: ongoing,
    host: BASE_URL
  });
}
