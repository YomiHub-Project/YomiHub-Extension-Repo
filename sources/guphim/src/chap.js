load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// Trang mã hoá luồng của mình: phát cùng phim, cùng tập từ thư mục phim công khai.
function execute(url) {
  var u = url.replace(/[?#].*$/, ''), film = u.replace(/-tap-[\w-]+$/, ''), m = /-tap-([\w-]+)$/.exec(u);
  var doc = C.html(film), names = [], all = [], opt, els = doc.select('h1, h2.mb-0, [aria-label^="Tên khác"] > span');
  for (var i = 0; i < els.size() && i < 8; i++) names.push(els.get(i).text());
  els = doc.select('a[href^="' + film.replace(/^https?:\/\/[^\/]+/i, '') + '-tap-"]');
  for (i = 0; i < els.size(); i++) all.push('tap ' + els.get(i).attr('href').split('-tap-').pop());
  // trang không có ô năm; năm nhắc trong lời giới thiệu chỉ dùng để loại phim trùng tên
  opt = PUB.span(all);
  opt.years = PUB.years(doc.select('#mvHead').text());
  var tags = doc.select("main a[href^='/danh-muc-the-loai/']");
  for (i = 0; i < tags.size(); i++) if (/hoạt hình|anime/i.test(tags.get(i).text())) opt.anime = true;
  var epNo = m ? m[1].replace(/^tap-/i, '') : '';
  var out = PUB.servers(names, epNo ? 'tap ' + epNo : 0, opt);
  return PUB.reply(out);
}
