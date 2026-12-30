load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var p = C.page(page);
  var tpl = (G.tabs && G.tabs[input]) || input || '/';
  var path = String(tpl).replace(/\[([^\]]*)\]/g, function (_, s) { return p > 1 ? s : ''; }).replace(/\{p\}/g, String(p));
  var url = C.fix(path);
  try {
    var doc = C.html(url, G.req);
    var grid = doc.select('.movies-section .movies-grid, .movies-grid').first();
    var els = grid ? grid.select('.movie-poster') : doc.select('.movie-poster');
    var items = [], seen = {};
    for (var i = 0; i < els.size(); i++) {
      var el = els.get(i);
      var lk = C.fix(X.pick(el, G.link));
      var nm = X.pick(el, G.title);
      if (!lk || !nm || seen[lk]) continue;
      seen[lk] = 1;
      items.push({ name: nm, link: lk, cover: C.fix(C.img(el.select('img').first())), description: '', host: BASE_URL });
    }
    var hasNext = doc.select('a[href*="/page/' + (p + 1) + '/"]').size() > 0;
    return Response.success(items, C.next(hasNext, p));
  } catch (e) {}
  return X.browse(input, page);
}
