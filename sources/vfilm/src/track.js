load('config.js');
load('lib_common.js');
load('lib_generic.js');

function vfReachable(u, ref, ua) {
  try {
    var hdrs = { 'Referer': ref };
    if (ua) hdrs['User-Agent'] = ua;
    var r = fetch(u, { method: 'HEAD', headers: hdrs });
    if (r && r.ok) return true;
    if (r && (r.status === 405 || r.status === 501)) {
      var g = fetch(u, { headers: { 'Referer': ref, 'Range': 'bytes=0-1', 'User-Agent': ua || '' } });
      return !!(g && (g.ok || g.status === 206));
    }
    return false;
  } catch (e) {
    return false;
  }
}

function execute(data) {
  var rawUrl = String(data || '').trim();
  if (!rawUrl) return Response.error('Không có URL phim');
  if (/\.(m3u8|mp4)(\?|$)/i.test(rawUrl)) return X.nativeTrack(rawUrl, BASE_URL + '/');

  var ua = typeof UserAgent !== 'undefined' && UserAgent.chrome ? UserAgent.chrome() : '';
  var r = C.get(rawUrl, { headers: ua ? { 'User-Agent': ua } : {} });
  if (!r || !r.ok) return Response.error('Không tải được trang phim (HTTP ' + (r ? r.status : 0) + ')');
  var pageUrl = r.url || rawUrl;
  var body = r.text() || '';

  // Free movies embed a JSON object of quality -> mp4 URL in `var a = '{...}';`
  var am = /var\s+a\s*=\s*'(\{[^']+\})'/.exec(body);
  if (am) {
    try {
      var obj = JSON.parse(am[1]);
      var keys = Object.keys(obj).sort(function (x, y) {
        var dx = obj[x] && obj[x].default ? 1 : 0;
        var dy = obj[y] && obj[y].default ? 1 : 0;
        if (dx !== dy) return dy - dx;
        return (parseInt(y, 10) || 0) - (parseInt(x, 10) || 0);
      });
      var cands = [];
      for (var i = 0; i < keys.length; i++) {
        var entry = obj[keys[i]];
        if (entry && entry.file) {
          var fileUrl = C.fix(String(entry.file).replace(/\\\//g, '/'));
          if (/\.(mp4|m3u8)(\?|$)/i.test(fileUrl)) cands.push(fileUrl);
        }
      }
      for (var j = 0; j < cands.length; j++) {
        if (j === cands.length - 1 || vfReachable(cands[j], pageUrl, ua)) {
          return X.nativeTrack(cands[j], pageUrl, ua);
        }
      }
    } catch (e) {}
  }

  var sniffed = C.sniff(body);
  if (sniffed) return X.nativeTrack(sniffed, pageUrl, ua);

  if (/đăng nhập hoặc sử dụng 3G|muaLePhim/i.test(body)) {
    return Response.error('Phim này trên vfilm.vn yêu cầu đăng nhập hoặc 3G Vinaphone; hãy chọn phim trong mục Phim miễn phí');
  }
  return X.track(rawUrl);
}
