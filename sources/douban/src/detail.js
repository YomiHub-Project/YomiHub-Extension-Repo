load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  if (String(url).indexOf("/reader/essay/") >= 0) {
    var doc = C.html(url);
    var name = doc.select("#article-static-content h1, h1").text().trim();
    var author = doc.select("#article-static-content .author, .author").text().trim();
    var desc = doc.select("#article-static-content article").text().replace(/\s+/g, " ").trim().slice(0, 300);
    return Response.success({
      name: name,
      cover: "",
      author: author,
      description: desc,
      detail: "Truyện ngắn miễn phí (Douban)",
      ongoing: false,
      genres: [],
      host: BASE_URL
    });
  }
  return X.detail(url);
}
