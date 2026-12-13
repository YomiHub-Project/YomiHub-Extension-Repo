load('config.js');
load('bili.js');

function execute(url) {
  var u = String(url || '');
  var sid = BILI.id(u);
  if (!sid) return Response.error('Không tìm thấy mã phim');
  if (u.indexOf('/video/') !== -1) {
    return Response.success([{ name: 'Xem video', url: BASE_URL + '/vi/video/' + sid, pay: false }]);
  }
  var list = [];
  try {
    var j = BILI.get('/intl/gateway/web/v2/ogv/play/episodes', { season_id: sid });
    var sections = (j && j.data && (j.data.sections || [{ episodes: j.data.episodes }])) || [];
    for (var i = 0; i < sections.length; i++) {
      var eps = sections[i] && sections[i].episodes;
      if (eps) {
        for (var k = 0; k < eps.length; k++) {
          var ep = eps[k];
          if (!ep || !ep.episode_id) continue;
          var name = ep.title_display || (ep.short_title_display + ' ' + (ep.long_title_display || '')).trim();
          list.push({
            name: name || ('Tập ' + (k + 1)),
            url: BASE_URL + '/vi/play/' + sid + '/' + ep.episode_id,
            pay: ep.limit !== 0
          });
        }
      }
    }
  } catch (e) {}
  if (!list.length) {
    list.push({ name: 'Xem video', url: BASE_URL + '/vi/video/' + sid, pay: false });
  }
  return Response.success(list);
}
