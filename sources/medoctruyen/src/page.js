load('config.js');
load('lib_common.js');
// Mục lục chia trang 100 chương: /truyen/<slug>/muc-luc/N
function execute(url) {
  var page = MEDOC.story(url);
  if (!page) return Response.error('URL truyện Mê Đọc Truyện không hợp lệ');
  var body = String(C.check(C.get(page), page).text() || ''), re = /\/muc-luc\/(\d+)/g, m, last = 1, out = [];
  while ((m = re.exec(body))) if (+m[1] > last) last = +m[1];
  for (var i = 1; i <= last; i++) out.push(last > 1 ? page + '/muc-luc/' + i : page);
  return Response.success(out);
}
