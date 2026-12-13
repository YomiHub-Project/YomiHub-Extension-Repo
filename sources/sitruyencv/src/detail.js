load('config.js');
load('lib_common.js');

function execute(url) {
  var id = stcvStoryId(url);
  if (!id) return Response.error("Không xác định được ID truyện: " + url);
  var j = stcvApi("/api/stories/" + id);
  var s = j && j.data;
  if (!s || !s.title) return Response.error("Không tìm thấy truyện");

  var author = (s.author && s.author.name) || "";
  var genres = [];
  var gNames = [];
  var cats = s.categories || [];
  for (var i = 0; i < cats.length; i++) {
    if (cats[i] && cats[i].name) {
      gNames.push(cats[i].name);
      if (cats[i].id) genres.push({ title: cats[i].name, input: "cat:" + cats[i].id, script: "gen.js" });
    }
  }
  var ongoing = s.status !== "completed" && s.status !== "full";
  var detail = [];
  if (author) detail.push("Tác giả: " + author);
  if (gNames.length) detail.push("Thể loại: " + gNames.join(", "));
  if (s.total_chapters) detail.push("Số chương: " + s.total_chapters);
  detail.push("Tình trạng: " + (ongoing ? "Đang ra" : "Hoàn thành"));

  return Response.success({
    name: s.title,
    cover: C.fix(s.cover_image_url || "", BASE_URL),
    author: author,
    description: s.description || "",
    detail: detail.join("<br>"),
    ongoing: ongoing,
    genres: genres,
    host: BASE_URL
  });
}
