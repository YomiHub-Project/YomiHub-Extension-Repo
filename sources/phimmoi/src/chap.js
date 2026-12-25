load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// Trang mã hoá luồng của mình: phát cùng phim, cùng tập từ thư mục phim công khai.
function execute(url) {
  var film = url.replace(/[?#].*$/, '').replace(/\/+$/, ''), slug = film.split('/').pop();
  // <h1>Tên</h1> … <p>Tên gốc</p> … <span>2025</span>; "episodes" của phim nằm trong JSON của trang
  var t = String(C.get(film.replace(/\/[^\/]*$/, '')).text() || ''), i = t.indexOf('<h1'), s = i < 0 ? '' : t.slice(i, i + 4000);
  var strip = function (x) { return x ? Html.parse(x[1]).text() : ''; };
  var names = [strip(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(s)), strip(/<p[^>]*>([\s\S]*?)<\/p>/.exec(s))];
  var re = /\{"id":\d+,"movie_id":\d+,"server":"[^"]*","name":"([^"]*)"/g, m, opt, all = [];
  t = t.replace(/\\"/g, '"');
  while ((m = re.exec(t))) all.push(m[1]);
  opt = PUB.span(all);
  opt.year = (/<span[^>]*>((?:19|20)\d\d)<\/span>/.exec(s) || [])[1];
  var out = PUB.servers(names, slug, opt);
  return PUB.reply(out);
}
