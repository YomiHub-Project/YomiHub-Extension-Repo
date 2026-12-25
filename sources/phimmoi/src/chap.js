load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// Trang mã hoá luồng của mình: phát cùng phim, cùng tập từ thư mục phim công khai.
function execute(url) {
  var film = url.replace(/[?#].*$/, '').replace(/\/+$/, ''), slug = film.split('/').pop();
  var doc = C.html(film.replace(/\/[^\/]*$/, '')), names = PUB.names(doc);
  var out = PUB.servers(names, slug, { year: PUB.pageYear(doc) });
  return out.length ? Response.success(out) : Response.error(PUB.MISSING);
}
