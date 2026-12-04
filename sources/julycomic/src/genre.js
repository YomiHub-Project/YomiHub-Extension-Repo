load("config.js");
function execute() {
  var j = jcFetch("/genres");
  var arr = Array.isArray(j && j.data) ? j.data : [];
  return Response.success(arr.map(function (g) {
    return { title: g.name, input: g.slug, script: "browse.js" };
  }).filter(function (g) { return g.title; }));
}
