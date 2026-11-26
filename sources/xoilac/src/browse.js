load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var p = C.page(page);
  if (p > 1) return Response.success([], '');
  var path = (G.tabs && G.tabs[input]) || input || '/';
  var doc = C.html(C.fix(path), G.req);
  return Response.success(xlParseMatches(doc), '');
}
