load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

function unwrapDirectStream(u) {
  u = String(u || '').trim();
  if (!u) return '';
  var m = /[?&](?:url|file|src|link)=([^&#]+)/i.exec(u);
  if (m) {
    try {
      var inner = decodeURIComponent(m[1]).trim();
      if (/^https?:\/\//i.test(inner)) {
        var innerPath = inner.split(/[?#]/)[0];
        if (/\.(?:m3u8|mp4)$/i.test(innerPath)) return inner;
      }
    } catch (e) {}
  }
  return u;
}

function isDirectStream(u) {
  var path = String(u || '').trim().split(/[?#]/)[0];
  return /\.(?:m3u8|mp4)$/i.test(path);
}

// Trang xếp theo nhóm dịch ("10, 11, 12, 01, 02…"): trả về đúng thứ tự tập khi tập nào cũng có số.
function inOrder(l) {
  for (var i = 0, w = []; i < l.length; i++) { var v = PUB.ep(l[i].name); if (!(v > 0)) return l; w.push({ v: v, i: i, x: l[i] }); }
  return w.sort(function (a, b) { return a.v - b.v || a.i - b.i; }).map(function (e) { return e.x; });
}
function siteToc(url) {
  var doc = siteDoc(pathOf(url).replace(/\/(xem-phim\.html)?$/, '') + '/xem-phim.html'), els = doc.select('a[data-hash]'), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var p = pathOf(els.get(i).attr('href')), t = String(els.get(i).text() || '').trim();
    if (!t || seen[p]) continue;
    seen[p] = 1;
    out.push({ name: /^\d/.test(t) ? 'Tập ' + t : t, url: BASE_URL + p });
  }
  if (out.length) {
    var h = doc.select('h1.Title').first() || doc.select('h1').first(), s = doc.select('.SubTitle').first();
    out = ncMore({ name: h ? String(h.text() || '').trim() : '', origin_name: s ? String(s.text() || '').trim() : '' }, inOrder(out));
  }
  return out.length ? Response.success(out) : Response.error('AVSub: phim này chưa có tập nào.');
}
// Tập NguonC đã có mà kho phát được chưa có: vẫn hiện đủ, ghi rõ là chưa phát được trong ứng dụng. Khi kho có thêm tập, chap.js tự phát.
function ncMore(m, out) {
  var k = PUB.keys([m.name, m.origin_name]), nos = {}, i, f = null, l = [];
  for (i = 0; i < out.length; i++) nos[PUB.ep(out[i].name.replace(/^\[[^\]]*\]\s*/, ''))] = 1;
  if (nos[0] || nos[-1]) return out;
  for (i = 0; i < k.ask.length && !l.length; i++) l = PUB.pick(k, ncSearch(PUB.query(k.ask[i])), PUB.year(m.year || m.publish_year), {});
  if (l.length === 1) f = ncFilm(l[0].slug);
  if (!f || !f.anime) return out;
  for (i = 0; i < f.eps.length; i++) { var n = PUB.ep(f.eps[i]); if (n > 0 && !nos[n]) { nos[n] = 1; out.push({ name: 'Tập ' + (n < 10 ? '0' : '') + n + ' (chưa có luồng trong ứng dụng)', url: ncEpUrl(f.slug, f.eps[i]) }); } }
  return out;
}
function ncToc(slug) {
  var f = ncFilm(slug), out = [];
  if (!f) return Response.error('KẾT NỐI: danh sách tập công khai (NguonC) không trả lời. Thử lại sau ít phút.');
  for (var i = 0; i < f.eps.length; i++) out.push({ name: /^\d/.test(f.eps[i]) ? 'Tập ' + f.eps[i] : f.eps[i], url: ncEpUrl(slug, f.eps[i]) });
  return out.length ? Response.success(out) : Response.error('AVSub: phim này chưa có tập nào.');
}
function execute(url) {
  if (ncSlug(url)) return ncToc(ncSlug(url));
  if (isSite(url)) return siteToc(url);
  var slug = apiSlug(url), m = slug ? apiData('movie/' + slug).movie : null;
  if (!m) return Response.error('AVSub: không tìm thấy phim này. Hãy tìm lại theo tên.');
  var eps = m.episodes || [], out = [], at = {};
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i];
    if (!ep || !ep.link) continue;
    var srv = String(ep.server || '').trim(), name = String(ep.name || ('Tập ' + (i + 1))).trim();
    var key = (srv + '|' + (ep.slug || name)).toLowerCase(), link = unwrapDirectStream(ep.link);
    if (at[key] === undefined) { at[key] = out.length; out.push({ name: (srv ? '[' + srv + '] ' : '') + name, url: link }); }
    else if (isDirectStream(link) && !isDirectStream(out[at[key]].url)) out[at[key]].url = link;
  }
  PUB.recent('avs_recent', slug);
  out = ncMore(m, out);
  return out.length ? Response.success(out) : Response.error('AVSub: phim này chưa có tập nào.');
}
