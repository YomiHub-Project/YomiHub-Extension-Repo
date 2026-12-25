load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var doc = C.html(C.fix(G.genrePage || '/'), G.req);
  var out = [], seen = {};
  var links = doc.select(G.genre);
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var title = String(a.text() || '').trim();
    var href = C.fix(a.attr('href'));
    if (!title || !href || seen[href]) continue;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'search.js' });
  }
  return Response.success(out);
}
