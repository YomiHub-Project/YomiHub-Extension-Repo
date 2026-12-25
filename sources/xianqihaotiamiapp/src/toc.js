load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.toc(url);
  if (!r || r.code !== 0 || !r.data) return r;
  var bm = /\/book\/(\d+)/.exec(String(url || ''));
  var bid = bm ? bm[1] : '';
  var out = [], seen = {};
  for (var i = 0; i < r.data.length; i++) {
    var ch = r.data[i];
    if (!ch || !ch.url) continue;
    var u = String(ch.url);
    var cm = /\/read\/(\d+)_\d+\.html/i.exec(u);
    if (!cm) continue;
    if (bid && cm[1] !== bid) continue;
    if (seen[u]) continue;
    seen[u] = 1;
    out.push(ch);
  }
  return Response.success(out);
}
