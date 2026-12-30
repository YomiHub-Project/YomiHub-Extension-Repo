load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Hai mục này trên trang đang rỗng.
function execute() {
  var r = X.genre();
  r.data = (r.data || []).filter(function (g) { return !/\/(?:phim-moi|hoat-hinh-anime|the-loai|quoc-gia)$/.test(g.input); });
  r.data.forEach(function (g) { g.input += '[?page={p}]'; g.script = 'browse.js'; });
  return r;
}
