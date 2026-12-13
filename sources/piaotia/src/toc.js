load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = C.fix(url);
  var tocUrl = u;
  if (/\/bookinfo\/(\d+)\/(\d+)\.html/i.test(u)) {
    var doc = C.html(u, G.req);
    var cu = X.pick(doc, G.ch_url);
    tocUrl = cu ? C.fix(cu) : u.replace(/\/bookinfo\/(\d+)\/(\d+)\.html.*/i, '/html/$1/$2/index.html');
  }
  var tdoc = C.html(tocUrl, G.req);
  var els = tdoc.select(G.ch_list);
  var list = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = a.attr('href') || '';
    if (!href || href.charAt(0) === '#' || /^javascript:/i.test(href) || seen[href]) continue;
    seen[href] = 1;
    list.push({
      name: a.text().trim() || a.attr('title'),
      url: X.rel(href, tocUrl),
      host: BASE_URL
    });
  }
  return Response.success(list);
}
