load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.0.4: HalimMovies "dox_ajax_player" — the episode page loads its player from /player/player.php by AJAX
function execute(url) {
  var doc = C.html(url);
  var a = doc.select('.halim-episode.active a[data-post-id]').first() || doc.select('a[data-post-id][data-ep]').first();
  if (!a) return X.servers(url);
  var q = function (type) { return BASE_URL + '/player/player.php?action=dox_ajax_player&post_id=' + a.attr('data-post-id') + '&chapter_st=' + a.attr('data-ep') + '&type=' + (type || '') + '&sv=' + (a.attr('data-sv') || '1'); };
  var types = doc.select('#halim-ajax-list-server .get-eps[data-type]'), out = [];
  for (var i = 0; i < types.size(); i++) out.push({ title: types.get(i).text() || ('Server ' + (i + 1)), data: q(types.get(i).attr('data-type')) });
  if (!out.length) out.push({ title: 'Server', data: q('') });
  // 0.1.4: các server của trang đều nhúng streamfree.vip (luồng mã hoá, tiện ích không giải) → báo lý do thay vì "0 luồng"
  var ok = [];
  for (i = 0; i < out.length; i++) if (!/streamfree\./i.test(C.get(out[i].data, { headers: { Referer: url } }).text() || '')) ok.push(out[i]);
  return ok.length ? Response.success(ok) : Response.error('HHPanda phát bằng trình phát mã hoá (streamfree.vip) nên app không lấy được luồng. Mở tập này bằng WebView để xem.');
}
