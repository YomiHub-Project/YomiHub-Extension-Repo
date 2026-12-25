load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var u = String(url || '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  var sm = /\/truyen\/([^\/]+)/.exec(u);
  var slug = sm ? sm[1] : '';
  var doc = C.html(url, G.req);
  var els = doc.select("div.bodyL a[href]");
  var list = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    if (a.closest && a.closest('.comic-item')) continue;
    var href = C.fix(a.attr('href'));
    if (!href || seen[href]) continue;
    if (slug && href.indexOf('/truyen/' + slug + '/') < 0) continue;
    var name = String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (!name) name = String(a.attr('title') || '').trim();
    if (!name) continue;
    seen[href] = 1;
    list.push({ name: name, url: href, host: BASE_URL });
  }
  list.reverse();
  return Response.success(list);
}
