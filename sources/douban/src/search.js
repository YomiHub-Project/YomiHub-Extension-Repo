load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var p = C.page(page);
  if (p > 1) return Response.success([], "");
  var arr = C.json(BASE_URL + "/j/search?q=" + C.enc(key));
  if (!Array.isArray(arr)) return Response.success([], "");
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    var x = arr[i];
    if (!x || !x.title || !x.url) continue;
    var author = (x.author && x.author.name) ? String(x.author.name).trim() : "";
    var summary = String(x.summary || "").replace(/\s+/g, " ").trim();
    out.push({
      name: String(x.title).trim(),
      link: C.fix(x.url),
      cover: x.thumbnail ? C.fix(x.thumbnail) : "",
      description: [author, summary].filter(Boolean).join(" — "),
      host: BASE_URL
    });
  }
  return Response.success(out, "");
}
