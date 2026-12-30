load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.5: số cuối địa chỉ là số trang (/the-loai/hanh-dong-1, -2…)
function execute() {
  var r = X.genre();
  (r.data || []).forEach(function (g) { g.input = String(g.input).replace(/-1$/, '-{p}'); g.script = 'browse.js'; });
  return r;
}
