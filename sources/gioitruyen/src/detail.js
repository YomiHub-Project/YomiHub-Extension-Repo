load('config.js');
function execute(url) {
  var s = api("/stories/" + slugOf(url));
  var done = /COMPLETED|FINISHED/i.test(s.completionStatus || "");
  var genres = [];
  if (s.categoryIds && s.categoryIds.length) {
    try {
      var cj = api("/categories");
      var map = {};
      var groups = (cj && cj.groups) || [];
      for (var gi = 0; gi < groups.length; gi++) {
        var cats = (groups[gi] && groups[gi].categories) || [];
        for (var ci = 0; ci < cats.length; ci++) {
          var c = cats[ci];
          if (c && c.id && c.slug && c.name) map[c.id] = c;
        }
      }
      var seen = {};
      for (var i = 0; i < s.categoryIds.length; i++) {
        var mc = map[s.categoryIds[i]];
        if (!mc || seen[mc.slug]) continue;
        seen[mc.slug] = 1;
        genres.push({ title: mc.name, input: BASE_URL + "/api/v1/categories/" + encodeURIComponent(mc.slug) + "/stories", script: "search.js" });
      }
    } catch (e) {}
  }
  return Response.success({
    name: s.title, cover: cover(s), author: s.originalAuthor || s.translatorName || "",
    description: s.synopsis || "", detail: done ? "Tình trạng: Hoàn thành" : "Tình trạng: Đang ra",
    ongoing: !done, genres: genres, host: BASE_URL
  });
}
