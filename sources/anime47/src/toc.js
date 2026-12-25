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

  // 0.1.4: đã đăng nhập thì có danh sách thật. Đường dẫn tập luôn theo số tập để không mất dấu đã xem khi đăng nhập hay đăng xuất.
  if (id) {
    var list = siteEpisodes(id);
    for (var k = 0; k < list.length; k++) {
      var tt = String(list[k].title || '');
      chapters.push({ name: 'Tập ' + list[k].no + (tt && !/^(t[aậ]p\s*)?[\d.]+$/i.test(tt) ? ': ' + tt : ''), url: BASE_URL + '/phim/' + slug + '/m' + id + '.html#ep=' + list[k].no });
    }
    if (chapters.length) return Response.success(chapters);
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
