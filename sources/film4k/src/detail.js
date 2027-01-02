load('config.js');
load('lib_common.js');
function execute(url) {
  var m = f4Api('watch/' + f4Slug(url)).movie, tv = m.mediaType === 'tv';
  var genres = f4Text(m.genres) || [];
  return Response.success({
    name: f4Text(m.title), cover: f4Text(m.poster) || m.backdrop || '', author: '', description: f4Text(m.overview),
    detail: [m.title && m.title.en && m.title.en !== f4Text(m.title) ? 'Tên gốc: ' + m.title.en : '', m.year ? 'Năm: ' + m.year : '', f4Text(m.country) ? 'Quốc gia: ' + f4Text(m.country) : '', m.maxRes ? 'Chất lượng: ' + m.maxRes : '',
      [m.viDub ? 'Thuyết minh' : '', m.viSubs ? 'Phụ đề Việt' : ''].filter(function (x) { return x; }).join(', '), m.score ? 'Điểm: ' + m.score : ''].filter(function (x) { return x; }).join('<br>'),
    ongoing: false, genres: Array.isArray(genres) ? genres : [], url: BASE_URL + '/movie/' + m.slug, host: BASE_URL
  });
}
