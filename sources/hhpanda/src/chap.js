load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.0.4: HalimMovies "dox_ajax_player" — the episode page loads its player from /player/player.php by AJAX
function execute(url) {
  var doc = C.html(url);
  var a = doc.select('.halim-episode.active a[data-post-id]').first() || doc.select('a[data-post-id][data-ep]').first();
  if (!a) return X.servers(url);
  var q = function (type) { return BASE_URL + '/player/player.php?action=dox_ajax_player&post_id=' + a.attr('data-post-id') + '&chapter_st=' + a.attr('data-ep') + '&type=' + (type || '') + '&sv=' + (a.attr('data-sv') || '1'); };
  var types = doc.select('#halim-ajax-list-server .get-eps[data-type]'), out = [];
  for (var i = 0; i < types.size(); i++) out.push({ title: types.get(i).text() || ('Server ' + (i + 1)), data: q(types.get(i).attr('data-type')) });
  if (!out.length) out.push({ title: 'Server', data: q('') });
  // 0.1.6: luôn thêm máy chủ của kho phim công khai
  // 0.1.4: server nhúng streamfree.vip mã hoá luồng → phát cùng phim, cùng tập từ thư mục phim công khai
  var ok = [];
  for (i = 0; i < out.length; i++) if (!/streamfree\./i.test(C.get(out[i].data, { headers: { Referer: url } }).text() || '')) ok.push(out[i]);
  try {
    // trang phim có tên gốc (h2.org_title), trang tập thì không
    var film = C.html(url.replace(/\/watch-([^\/]+)\/[\s\S]*$/, '/$1'));
    var els = doc.select('.halim-episode a, .halim-list-eps a'), all = [];
    for (i = 0; i < els.size(); i++) all.push(els.get(i).text());
    var opt = PUB.span(all);
    opt.anime = true;
    ok = ok.concat(PUB.servers(PUB.names(film), a.text() || a.attr('data-ep'), opt));
  } catch (e) {}
  return PUB.reply(ok);
}
