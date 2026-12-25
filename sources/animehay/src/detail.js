load('config.js');
load('lib_common.js');
load('lib_generic.js');
function names(list) {
  return (Array.isArray(list) ? list : []).map(function (x) { return String((x && x.name) || x || '').trim(); }).filter(function (n) { return n && n.toLowerCase() !== 'đang cập nhật'; });
}
function execute(url) {
  var m = apiMovie(url);
  if (!m || !m.name) return Response.error(NOT_FOUND);
  return Response.success({
    name: m.name, cover: movieItem(m).cover, author: (names(m.directors).length ? names(m.directors) : names(m.actors)).slice(0, 5).join(', '),
    description: String(m.content || '').replace(/<[^>]+>/g, '').trim(),
    detail: m.episode_current ? 'Tiến độ: ' + m.episode_current : '',
    ongoing: m.status === 'ongoing', genres: names(m.categories), url: url
  });
}
