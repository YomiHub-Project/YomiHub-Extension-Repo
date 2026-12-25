load('config.js');
load('lib_common.js');
load('lib_generic.js');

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

function siteToc(url) {
  var els = siteDoc(pathOf(url).replace(/\/(xem-phim\.html)?$/, '') + '/xem-phim.html').select('a[data-hash]'), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var p = pathOf(els.get(i).attr('href')), t = String(els.get(i).text() || '').trim();
    if (!t || seen[p]) continue;
    seen[p] = 1;
    out.push({ name: /^\d/.test(t) ? 'Tập ' + t : t, url: BASE_URL + p });
  }
  return out.length ? Response.success(out) : Response.error('AVSub: phim này chưa có tập nào.');
}
function execute(url) {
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
  return out.length ? Response.success(out) : Response.error('AVSub: phim này chưa có tập nào.');
}
