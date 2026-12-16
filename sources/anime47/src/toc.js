load('config.js');
load('lib_common.js');

function execute(url) {
  var chapters = [];
  var epCount = 1;
  var id = '';
  var slug = 'anime';

  var mHash = /#meta=([^&]+)/.exec(url);
  if (mHash) {
    try {
      var meta = JSON.parse(decodeURIComponent(mHash[1]));
      epCount = parseInt(meta.ep, 10) || 1;
      id = meta.id || '';
    } catch (e) {}
  }

  var mId = /m([0-9]+)\.html/i.exec(url) || /\/([0-9]+)(?:\/|\.html|$)/.exec(url);
  if (!id && mId) id = mId[1];

  var mSlug = /\/phim\/([^\/?#]+)/.exec(url);
  if (mSlug) slug = mSlug[1];

  // Try API /anime/{id}/episodes if available
  if (id) {
    try {
      var d = requestApiJson('/anime/' + id + '/episodes');
      var list = d.data || d.episodes || [];
      if (list && list.length > 0) {
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          chapters.push({
            name: item.name || ('Tập ' + (i + 1)),
            // 0.1.3: trang xem mới /xem/<slug>-<animeId>/ep-<số>-<episodeId> (quét Cốc Cốc 16/12/2026)
            url: item.id ? (BASE_URL + '/xem/' + slug + '-' + id + '/ep-' + (item.episode_number || (i + 1)) + '-' + item.id)
                         : (BASE_URL + '/phim/' + slug + '/m' + id + '.html#ep=' + (item.episode_number || (i + 1)))
          });
        }
        return Response.success(chapters);
      }
    } catch (e) {}
  }

  // 0.1.3: API danh sách tập trả 401 khi chưa đăng nhập (kể cả /anime/<id>/episodes). Mã tập (episodeId) chỉ có
  // trong API → dựng danh sách theo số tập, mỗi mục trỏ về trang phim (mở được bằng WebView để đăng nhập/xem).
  for (var i = 1; i <= Math.max(1, epCount); i++) {
    chapters.push({
      name: 'Tập ' + i,
      url: BASE_URL + '/phim/' + slug + '/m' + (id || '0') + '.html#ep=' + i
    });
  }

  return Response.success(chapters);
}
