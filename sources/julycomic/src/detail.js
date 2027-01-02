load("config.js");
function execute(url) {
  var slug = jcSlug(url);
  if (!slug) return Response.error("Không tìm thấy mã truyện");
  var j = jcFetch("/stories/" + encodeURIComponent(slug));
  var d = j && j.data;
  if (!d) return Response.error("Không tìm thấy truyện");
  var genres = (d.genres || []).map(function (g) {
    return { title: g.name, input: g.slug, script: "browse.js" };
  }).filter(function (g) { return g.title; });
  var authorList = [];
  var authorSeen = {};
  var rawAuthors = [d.author, d.artist];
  for (var ai = 0; ai < rawAuthors.length; ai++) {
    var av = rawAuthors[ai] ? String(rawAuthors[ai]).trim() : "";
    if (!av) continue;
    var ak = av.toLowerCase();
    if (!authorSeen[ak]) {
      authorSeen[ak] = 1;
      authorList.push(av);
    }
  }
  var author = authorList.join(", ");
  var desc = d.description || "";
  if (desc && typeof Html !== "undefined" && Html && typeof Html.parse === "function") {
    try {
      var dd = Html.parse("<div id='__jc_desc__'>" + desc + "</div>", BASE_URL);
      var dt = dd.select("#__jc_desc__").text();
      if (dt) desc = String(dt).replace(/\s+/g, " ").trim();
    } catch (e) {}
  }
  var ongoing = d.status !== "completed";
  return Response.success({
    name: d.title || slug,
    cover: jcCover(d.cover_path),
    author: author,
    description: desc,
    detail: d.status ? ("Tình trạng: " + d.status) : "",
    ongoing: ongoing,
    genres: genres,
    host: BASE_URL
  });
}
