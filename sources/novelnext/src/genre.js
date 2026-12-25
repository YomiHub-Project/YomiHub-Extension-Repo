load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var doc = C.html(C.fix(G.genrePage || '/'), G.req);
  var els = doc.select(G.genre);
  var out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = C.fix(a.attr('href'));
    var title = String(a.text() || '').replace(/\s*\(\d+\)\s*$/, '').trim();
    if (!href || !title || seen[href]) continue;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'search.js' });
  }
  return Response.success(out);
}
