load('config.js');
load('lib_common.js');

function execute() {
  var j = stcvApi("/api/categories/");
  var items = (j && j.data && j.data.items) || [];
  var out = [];
  for (var i = 0; i < items.length; i++) {
    var c = items[i];
    if (!c || !c.id || !c.name) continue;
    out.push({ title: c.name, input: "cat:" + c.id, script: "gen.js" });
  }
  return Response.success(out);
}
