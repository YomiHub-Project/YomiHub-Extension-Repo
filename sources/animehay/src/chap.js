load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.7: gom đủ mọi máy chủ cùng tập trực tiếp từ API (ưu tiên luồng .m3u8/.mp4, đủ tên miền), rồi nối các kho phim công khai còn lại
function filmOf(slug) { return apiData('movie/' + slug).movie; }
function ahUnwrap(u) {
  u = String(u || '').trim();
  if (!u) return '';
  var m = /[?&](?:url|file|src|link)=([^&#]+)/i.exec(u);
  if (m) {
    try {
      var inner = decodeURIComponent(m[1]).trim();
      if (/^https?:\/\//i.test(inner) && /\.(?:m3u8|mp4)$/i.test(inner.split(/[?#]/)[0])) return inner;
    } catch (e) {}
  }
  return C.fix(u);
}
function ahDirect(u) { return /\.(?:m3u8|mp4)$/i.test(String(u || '').split(/[?#]/)[0]); }
function execute(url) {
  var raw = String(url || '').trim(), clean = ahUnwrap(raw);
  var main = { title: 'AnimeHay', data: clean || raw }, slugs = [];
  try { slugs = String(localStorage.getItem('ahay_recent') || '').split('|'); } catch (e) {}
  for (var i = 0; i < slugs.length; i++) {
    if (!slugs[i]) continue;
    try {
      var m = filmOf(slugs[i]), eps = (m && m.episodes) || [], cur = null, names = [], j;
      for (j = 0; j < eps.length; j++) {
        names.push(eps[j].name);
        var el = String(eps[j].link || '');
        if (!cur && (el.indexOf(raw) >= 0 || (clean && ahUnwrap(el) === clean))) cur = eps[j];
      }
      if (!cur) continue;
      if (cur.server) main.title = 'AnimeHay ' + String(cur.server).trim();
      var wantKey = String(cur.slug || cur.name || '').toLowerCase(), wantNo = PUB.ep(cur.name);
      var direct = [], other = [], seen = {};
      if (ahDirect(main.data)) { direct.push(main); seen[main.data] = 1; }
      else if (main.data) { other.push(main); seen[main.data] = 1; }
      for (j = 0; j < eps.length; j++) {
        var ep = eps[j];
        if (!ep || !ep.link) continue;
        var ek = String(ep.slug || ep.name || '').toLowerCase(), en = PUB.ep(ep.name);
        if (ek !== wantKey && !(wantNo >= 0 && en === wantNo)) continue;
        var lk = ahUnwrap(ep.link);
        if (!lk || !/^https?:\/\//i.test(lk) || seen[lk]) continue;
        seen[lk] = 1;
        var item = { title: 'AnimeHay' + (ep.server ? ' ' + String(ep.server).trim() : ''), data: lk };
        if (ahDirect(lk)) direct.push(item);
        else other.push(item);
      }
      var out = direct.concat(other);
      var opt = PUB.span(names);
      opt.year = PUB.year(m.year || m.publish_year);
      opt.anime = true;
      return Response.success(PUB.add(out, [m.name, m.origin_name], cur.name, names, opt));
    } catch (e) {}
  }
  return Response.success([main]);
}
