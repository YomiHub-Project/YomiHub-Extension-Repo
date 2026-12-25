load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// Trang mã hoá luồng của mình: phát cùng phim, cùng tập từ thư mục phim công khai.
function execute(url) {
  var u = url.replace(/[?#].*$/, ''), m = /-tap-([\w-]+)$/.exec(u);
  var doc = C.html(u.replace(/-tap-[\w-]+$/, ''));
  var out = PUB.servers(PUB.names(doc), m ? 'tap ' + m[1] : 0, { year: PUB.pageYear(doc) });
  return out.length ? Response.success(out) : Response.error(PUB.MISSING);
}
