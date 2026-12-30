load('config.js');
load('lib_common.js');
load('lib_generic.js');
function names(list) {
  return (Array.isArray(list) ? list : []).map(function (x) { return String((x && x.name) || x || '').trim(); }).filter(function (n) { return n && n.toLowerCase() !== 'đang cập nhật'; });
}
function siteDetail(url) {
  var doc = siteDoc(pathOf(url).replace(/\/?$/, '/')), one = function (q) { var e = doc.select(q).first(); return e ? String(e.text() || '').replace(/\s+/g, ' ').trim() : ''; };
  var img = doc.select('.Image img, .TPost img').first(), li = doc.select('.InfoList li'), genres = [], author = '', status = '';
  for (var i = 0; i < li.size(); i++) {
    var t = String(li.get(i).text() || '').replace(/\s+/g, ' ').trim();
    if (/^Thể loại/i.test(t)) genres = t.replace(/^[^:]*:/, '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; });
    if (/^Đạo diễn/i.test(t)) author = t.replace(/^[^:]*:/, '').trim();
    if (/^Trạng thái/i.test(t)) status = t.replace(/^[^:]*:/, '').trim();
  }
  return Response.success({ name: one('h1.Title') || one('h1'), cover: img ? C.fix(img.attr('data-src') || img.attr('src') || '') : '', author: author, description: [one('.SubTitle'), one('.Description')].filter(function (x) { return x; }).join('\n\n'), detail: status, ongoing: /đang chiếu|cập nhật/i.test(status), genres: genres, url: url });
}
function execute(url) {
  if (ncSlug(url)) {
    var f = ncFilm(ncSlug(url));
    if (!f) return Response.error('KẾT NỐI: danh sách phim công khai (NguonC) không trả lời. Thử lại sau ít phút.');
    return Response.success({ name: f.name, cover: f.cover, author: '', description: [f.origin_name, f.content].filter(function (x) { return x; }).join('\n\n'), detail: f.progress ? 'Tiến độ: ' + f.progress : '', ongoing: !/hoàn tất|full/i.test(f.progress), genres: f.genres, url: url });
  }
  if (isSite(url)) return siteDetail(url);
  var slug = apiSlug(url), m = slug ? apiData('movie/' + slug).movie : null;
  if (!m || !m.name) return Response.error('AVSub: không tìm thấy phim này. Hãy tìm lại theo tên.');
  return Response.success({
    name: m.name, cover: movieItem(m).cover, author: (names(m.directors).length ? names(m.directors) : names(m.actors)).slice(0, 5).join(', '),
    description: String(m.content || '').replace(/<[^>]+>/g, '').trim(),
    detail: m.episode_current ? 'Tiến độ: ' + m.episode_current : '',
    ongoing: m.status === 'ongoing', genres: names(m.categories), url: url
  });
}
