load('config.js');
load('lib_common.js');

// 0.1.7: liệt kê đủ mọi máy chủ (Phụ đề, Thuyết Minh...) của cùng tập từ API by-idMovie, giữ máy chủ đang chọn đứng đầu và URL đầy đủ
function execute(url) {
  var u = C.fix(String(url || '').trim());
  var main = { title: 'HiHiPhim', data: u };
  if (!/^https?:\/\/api\.hihiphim\.com\/embed\/\d+/i.test(u)) return Response.success([main]);
  try {
    var body = C.check(C.get(u, { headers: { Referer: BASE_URL + '/' } }), u).text() || '';
    var m = /var\s+episode\s*=\s*(\{[^\n]*?\})\s*;/.exec(body);
    if (!m) return Response.success([main]);
    var ep = JSON.parse(m[1]);
    if (!ep || !ep.movieId) return Response.success([main]);
    if (ep.server) main.title = 'HiHiPhim ' + String(ep.server).trim();
    var eps = C.json(BASE_URL + '/baseapi/api/v1/episodes/by-idMovie/' + ep.movieId);
    if (!eps || !eps.length) return Response.success([main]);
    var out = [main], seen = {};
    seen[u] = 1;
    var wantSeason = ep.season_number || 1;
    var wantSlug = String(ep.slug || '').toLowerCase();
    var wantName = String(ep.name || '').trim().toLowerCase();
    for (var i = 0; i < eps.length; i++) {
      var e = eps[i];
      if (!e || !e.id) continue;
      if ((e.season_number || 1) !== wantSeason) continue;
      var es = String(e.slug || '').toLowerCase();
      var en = String(e.name || '').trim().toLowerCase();
      if ((wantSlug && es === wantSlug) || (wantName && en === wantName)) {
        var eu = 'https://api.hihiphim.com/embed/' + e.id;
        if (seen[eu]) continue;
        seen[eu] = 1;
        out.push({ title: 'HiHiPhim' + (e.server ? ' ' + String(e.server).trim() : ''), data: eu });
      }
    }
    return Response.success(out);
  } catch (e) {
    return Response.success([main]);
  }
}
