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

// API trả mỗi tập 2 link (m3u8 trực tiếp và trang nhúng) của cùng một luồng: gộp theo server + tập, ưu tiên link trực tiếp.
function execute(url) {
  var m = apiMovie(url);
  if (!m) return Response.error(NOT_FOUND);
  var eps = m.episodes || [], out = [], at = {};
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i];
    if (!ep || !ep.link) continue;
    var srv = String(ep.server || '').trim(), name = String(ep.name || ('Tập ' + (i + 1))).trim();
    var key = (srv + '|' + (ep.slug || name)).toLowerCase(), link = unwrapDirectStream(ep.link);
    if (at[key] === undefined) { at[key] = out.length; out.push({ name: (srv ? '[' + srv + '] ' : '') + name, url: link, web: BASE_URL + '/phim/' + m.slug + (ep.slug ? '/' + ep.slug : '') }); } // web: trang tập cho nút WebView
    else if (isDirectStream(link) && !isDirectStream(out[at[key]].url)) out[at[key]].url = link;
  }
  if (m.slug) PUB.recent('ahay_recent', m.slug);
  return out.length ? Response.success(out) : Response.error('AnimeHay: phim này chưa có tập nào.');
}
