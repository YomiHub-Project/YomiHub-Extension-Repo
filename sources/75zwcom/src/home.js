load('config.js');
function execute() {
  var out = [];
  for (var i = 0; i < TABS.length; i++) {
    out.push({ title: TABS[i].title, input: TABS[i].input, script: "browse.js" });
  }
  return Response.success(out);
}
