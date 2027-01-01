load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var path = url.replace(/^https?:\/\/[^\/]+/i, '').replace(/[?#].*$/, '');
  var els = C.html(url).select('a[href^="' + path + '-tap-"]'), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var h = els.get(i).attr('href'), n = (/-tap-([\w-]+)$/.exec(h) || [])[1];
    if (!n) continue;
    n = n.replace(/^tap-/i, '');
    if (!n || seen[n]) continue;
    seen[n] = 1;
    out.push({ name: 'Tập ' + n, url: C.fix(h) });
  }
  out.sort(function (a, b) { return parseInt(a.name.slice(4), 10) - parseInt(b.name.slice(4), 10); });
  return Response.success(out.length ? out : [{ name: 'Xem phim', url: url }]);
}
