load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.pages(url);
  if (r && r.code === 0 && Array.isArray(r.data)) {
    var filtered = r.data.filter(function (u) {
      return u && !/\/assets\/images\/nettruyenviet\.(?:webp|png|jpe?g|gif)/i.test(u);
    });
    if (filtered.length) return Response.success(filtered);
  }
  return r;
}
