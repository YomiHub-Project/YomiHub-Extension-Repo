load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var list = [];
  for (var k in G.tabs) {
    var path = G.tabs[k].replace(/\[.*?\]/g, '');
    list.push({ title: k, input: BASE_URL + path, script: "search.js" });
  }
  return Response.success(list);
}
