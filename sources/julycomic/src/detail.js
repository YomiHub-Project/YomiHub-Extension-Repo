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
  var author = [d.author, d.artist].filter(Boolean).join(", ");
  var ongoing = d.status !== "completed";
  return Response.success({
    name: d.title || slug,
    cover: jcCover(d.cover_path),
    author: author,
    description: d.description || "",
    detail: d.status ? ("Tình trạng: " + d.status) : "",
    ongoing: ongoing,
    genres: genres,
    host: BASE_URL
  });
}
