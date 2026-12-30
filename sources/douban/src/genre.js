load('config.js');
function execute() {
  var out = [];
  for (var i = 0; i < G.genres.length; i++) {
    out.push({ title: G.genres[i].title, input: G.genres[i].input, script: "browse.js" });
  }
  return Response.success(out);
}
