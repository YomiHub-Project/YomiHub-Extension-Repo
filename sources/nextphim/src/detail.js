load('config.js');
load('lib_common.js');

function execute(url) {
  var html = NP.getHtml(url);
  var doc = Html.parse(html, url);
  var meta = function (p) {
    var e = doc.select('meta[property="' + p + '"], meta[name="' + p + '"]').first();
    return e ? String(e.attr("content") || "").trim() : "";
  };
  var h1 = doc.select("h1").first();
  var name = (h1 ? h1.text() : "").replace(/\s+/g, " ").trim() || meta("og:title");
  var cover = meta("og:image");
  var content = doc.select(".entry-content, .mv-synopsis, .mv-content").first();
  var desc = meta("og:description") || meta("description") || (content ? content.text().replace(/\s+/g, " ").trim().slice(0, 1500) : "");
  var genreEls = doc.select('.mv-genres a, .mv-info a[href*="/the-loai/"], main a[href*="/the-loai/"], .entry-content a[href*="/the-loai/"], a[href*="/genre/"]');
  var genres = [];
  var gSeen = {};
  for (var i = 0; i < genreEls.size(); i++) {
    var g = String(genreEls.get(i).text() || "").replace(/\s+/g, " ").trim();
    if (g && !gSeen[g]) {
      gSeen[g] = 1;
      genres.push(g);
    }
  }
  return Response.success({
    name: name,
    cover: cover,
    author: "NextPhim",
    description: desc,
    detail: "",
    ongoing: false,
    genres: genres,
    url: url,
    host: BASE_URL
  });
}
