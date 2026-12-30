load('config.js');
function execute() {
  var out = [];
  for (var i = 0; i < GENRES.length; i++) {
    out.push({ title: GENRES[i].title, input: GENRES[i].input, script: "browse.js" });
  }
  return Response.success(out);
}
