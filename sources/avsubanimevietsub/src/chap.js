load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

// Trang phát: tập của trang → /ajax/player. Chỉ dùng khi trả thẳng tệp .m3u8/.mp4; trang nhúng thì không can thiệp.
function direct(hash, id) {
  try {
    var r = fetch(BASE_URL + '/ajax/player', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', 'Referer': BASE_URL + '/' }, body: 'link=' + encodeURIComponent(hash) + '&id=' + encodeURIComponent(id) });
    var d = JSON.parse(r.text()), l = d.link;
    if (Array.isArray(l)) l = l[0] && l[0].file;
    return /^https?:\/\/[^?#]+\.(m3u8|mp4)([?#]|$)/i.test(l || '') ? l : '';
  } catch (e) { return ''; }
}
function filmOf(slug) { return apiData('movie/' + slug).movie; }
function execute(url) {
  var nc = ncSlug(url), tap = /[?&]tap=([^&#]*)/.exec(url);
  if (nc) {
    var f = ncFilm(nc);
    if (!f) return Response.error('KẾT NỐI: danh sách phim công khai (NguonC) không trả lời. Thử lại sau ít phút.');
    var o = PUB.span(f.eps);
    o.year = PUB.year(f.year);
    o.anime = true;
    var got = PUB.servers([f.name, f.origin_name], tap ? decodeURIComponent(tap[1]) : 'Full', o);
    if (got.length || PUB.down) return PUB.reply(got);
    return Response.error('AVSub: tập này chưa có luồng phát được trong ứng dụng. Hãy quay lại trang phim, bấm nút WebView để xem trên trang AnimeVietsub, hoặc thử lại sau vài ngày.');
  }
  if (!isSite(url)) return Response.success(PUB.film('avs_recent', 'AnimeVietsub', url));
  var path = pathOf(url), doc = siteDoc(path), els = doc.select('a[data-hash]'), cur = null;
  for (var i = 0; i < els.size() && !cur; i++) if (pathOf(els.get(i).attr('href')) === path) cur = els.get(i);
  if (!cur) return Response.error(PUB.MISSING);
  var film = (/-a(\d+)\//.exec(path) || [])[1], l = direct(cur.attr('data-hash'), film);
  if (l) return Response.success([{ title: 'AnimeVietsub', data: l }]);
  var info = siteDoc(path.replace(/\/[^\/]*$/, '/')), h = info.select('h1.Title').first() || info.select('h1').first(), s = info.select('.SubTitle').first();
  var title = String(h ? h.text() : '').trim(), sub = String(s ? s.text() : '').trim(), all = [];
  for (i = 0; i < els.size(); i++) all.push(els.get(i).text());
  // cùng phim, cùng tập trên thư mục phim công khai; thà không có luồng còn hơn mở nhầm
  var opt = PUB.span(all);
  opt.anime = true;
  var out = PUB.servers([title, sub].concat(sub.split(/\s*[,|]\s+/)), cur.text(), opt);
  return PUB.reply(out);
}
