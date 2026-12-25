load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Menu có cả phim lẻ tẻ; mục thể loại chỉ có một cấp đường dẫn.
function execute() {
  var r = X.genre();
  r.data = (r.data || []).filter(function (g) { return /\/(?:page-)?phim-[\w-]+\/$/.test(g.input) && g.input.split('/').length === 5; });
  r.data.forEach(function (g) { g.script = 'browse.js'; });
  return r;
}
