load('config.js');
load('bili.js');

function execute(url) {
  var u = String(url || '');
  var sid = BILI.id(u);
  if (!sid) return Response.error('Không tìm thấy mã phim');
  if (u.indexOf('/video/') === -1) {
    try {
      var j = BILI.get('/intl/gateway/web/v2/ogv/media/season_info', { season_id: sid });
      var sn = (j && j.data && j.data.season) || {};
      if (sn.title) {
        var genres = [];
        if (sn.styles) {
          for (var i = 0; i < sn.styles.length; i++) {
            if (sn.styles[i] && sn.styles[i].title) genres.push(sn.styles[i].title);
          }
        }
        return Response.success({
          name: sn.title,
          cover: sn.vertical_cover || sn.horizontal_cover || sn.cover || '',
          author: sn.origin_name || (sn.actors && sn.actors[0] && sn.actors[0].name) || 'Bilibili',
          description: sn.description || '',
          detail: (sn.index_show || '') + (sn.view ? ' · ' + sn.view : ''),
          ongoing: (sn.index_show || '').indexOf('Trọn bộ') === -1,
          genres: genres,
          url: BASE_URL + '/vi/play/' + sid
        });
      }
    } catch (e) {}
  }

  // Fallback for UGC videos (/vi/video/<aid>)
  var title = 'Bilibili Video #' + sid;
  var cover = '';
  var desc = '';
  try {
    var r = fetch(BASE_URL + '/vi/video/' + sid, { headers: { 'User-Agent': BILI.UA } });
    if (r && r.ok) {
      var doc = r.html();
      var ogTitle = doc.select('meta[property="og:title"]').attr('content') || doc.select('h1').text();
      if (ogTitle) title = ogTitle.replace(/\s*[-|]\s*Bilibili.*$/i, '').trim();
      cover = doc.select('meta[property="og:image"]').attr('content') || '';
      desc = doc.select('meta[name="description"]').attr('content') || '';
    }
  } catch (e2) {}
  return Response.success({
    name: title,
    cover: cover,
    author: 'Bilibili',
    description: desc,
    detail: 'Video UGC',
    ongoing: false,
    genres: [],
    url: BASE_URL + '/vi/video/' + sid
  });
}
