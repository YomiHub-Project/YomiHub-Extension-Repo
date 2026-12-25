load('config.js');
load('lib_common.js');
load('lib_generic.js');

var OPEN_WEB = 'AVSub: tập này chỉ phát được trên trang. Mở bằng WebView để xem.';
function epNo(s) { var m = /(\d+)/.exec(String(s || '')); return m ? parseInt(m[1], 10) : -1; }
// Trang phát: tập của trang → /ajax/player. Chỉ dùng khi trả thẳng tệp .m3u8/.mp4; trang nhúng thì không can thiệp.
function direct(hash, id) {
  try {
    var r = fetch(BASE_URL + '/ajax/player', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', 'Referer': BASE_URL + '/' }, body: 'link=' + encodeURIComponent(hash) + '&id=' + encodeURIComponent(id) });
    var d = JSON.parse(r.text()), l = d.link;
    if (Array.isArray(l)) l = l[0] && l[0].file;
    return /^https?:\/\/[^?#]+\.(m3u8|mp4)([?#]|$)/i.test(l || '') ? l : '';
  } catch (e) { return ''; }
}
// Cùng phim trên JSON công khai: tên (hoặc tên gốc) phải trùng hẳn một trong các tên của trang, rồi mới lấy đúng số tập.
function publicLinks(names, no) {
  var want = {}, asked = {}, i, k;
  names.forEach(function (n) { [n].concat(String(n).split(/\s+[-–]\s+/)).forEach(function (x) { x = String(x).trim(); if (slugify(x).length > 2) want[slugify(x)] = x; }); });
  for (var key in want) {
    if (asked[key]) continue;
    asked[key] = 1;
    var list = [];
    try { list = apiSearch(want[key], 1).list; } catch (e) {}
    for (i = 0; i < list.length; i++) {
      if (!want[slugify(list[i].name)] && !want[slugify(list[i].origin_name)]) continue;
      var eps = (apiData('movie/' + list[i].slug).movie || {}).episodes || [], out = [], seen = {};
      for (k = 0; k < eps.length; k++) {
        var sv = String(eps[k].server || 'Server');
        if (!eps[k].link || seen[sv]) continue;
        if (no >= 0 ? epNo(eps[k].name) !== no && !(no === 1 && eps.length <= 2 && /full/i.test(eps[k].name)) : !/full/i.test(eps[k].name)) continue;
        seen[sv] = 1;
        out.push({ title: sv, data: eps[k].link });
      }
      if (out.length) return out;
    }
  }
  return [];
}
function execute(url) {
  if (!isSite(url)) return X.servers(url);
  var path = pathOf(url), doc = siteDoc(path), els = doc.select('a[data-hash]'), cur = null;
  for (var i = 0; i < els.size() && !cur; i++) if (pathOf(els.get(i).attr('href')) === path) cur = els.get(i);
  if (!cur) return Response.error(OPEN_WEB);
  var film = (/-a(\d+)\//.exec(path) || [])[1], l = direct(cur.attr('data-hash'), film);
  if (l) return Response.success([{ title: 'AnimeVietsub', data: l }]);
  var info = siteDoc(path.replace(/\/[^\/]*$/, '/')), h = info.select('h1.Title').first() || info.select('h1').first(), s = info.select('.SubTitle').first();
  var out = publicLinks([h ? h.text() : '', s ? s.text() : ''], epNo(cur.text()));
  return out.length ? Response.success(out) : Response.error(OPEN_WEB);
}
