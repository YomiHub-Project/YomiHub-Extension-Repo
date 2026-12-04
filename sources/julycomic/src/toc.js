load("config.js");
function execute(url) {
  var slug = jcSlug(url);
  if (!slug) return Response.error("Không tìm thấy mã truyện");
  var j = jcFetch("/stories/" + encodeURIComponent(slug) + "/chapters");
  var chs = (j && j.data && Array.isArray(j.data.chapters)) ? j.data.chapters : [];
  var out = [];
  for (var i = 0; i < chs.length; i++) {
    var c = chs[i];
    if (!c || !c.slug) continue;
    var name = c.title ? String(c.title).trim() : ("Chương " + (c.number != null ? c.number : (i + 1)));
    out.push({
      name: name,
      url: BASE_URL + "/story/" + slug + "/" + c.slug,
      pay: c.is_public === false,
      host: BASE_URL
    });
  }
  return Response.success(out);
}
