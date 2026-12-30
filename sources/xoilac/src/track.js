load('config.js');
load('lib_common.js');
load('lib_generic.js');

var IOS_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

function extractOrigin(u) {
  var m = /^https?:\/\/[^/?#]+/i.exec(String(u || ''));
  return m ? m[0] : BASE_URL;
}

function tryChannel(chUrl, refUrl) {
  var r = C.get(chUrl, {
    headers: {
      'User-Agent': IOS_UA,
      'Referer': refUrl
    }
  });
  if (!r || !r.ok) return null;
  var body = C.cleanDevTools(r.text() || '');
  var stream = C.sniff(body);
  if (!stream || !/\.m3u8(?:[?#]|$)/i.test(stream)) return null;
  var chOrigin = extractOrigin(chUrl);
  // Verify the HLS playlist is actively broadcasting (avoid 404 stream not found)
  var chk = C.get(stream, {
    headers: {
      'User-Agent': IOS_UA,
      'Referer': chUrl,
      'Origin': chOrigin
    }
  });
  if (!chk || !chk.ok) return null;
  var m3u8Txt = chk.text() || '';
  if (m3u8Txt.indexOf('#EXTM3U') < 0) return null;
  return {
    type: 'native',
    data: stream,
    mimeType: 'application/x-mpegURL',
    headers: {
      'Referer': chUrl,
      'Origin': chOrigin,
      'User-Agent': IOS_UA
    }
  };
}

function execute(data) {
  var rawUrl = String(data || '').trim();
  if (!rawUrl) return Response.error('Không có URL trận đấu');
  if (/\.(m3u8|mp4)(\?|$)/i.test(rawUrl)) return X.nativeTrack(rawUrl, BASE_URL + '/', IOS_UA);

  if (/\/ajax\/chanel\//i.test(rawUrl)) {
    var direct = tryChannel(rawUrl, BASE_URL + '/');
    if (direct) return Response.success(direct);
    return Response.error('Luồng phát trực tiếp này hiện không khả dụng, vui lòng chọn server khác');
  }

  var r = C.get(rawUrl, {
    headers: {
      'User-Agent': IOS_UA,
      'Referer': BASE_URL + '/'
    }
  });
  if (!r || !r.ok) return Response.error('Không tải được trang trận đấu (HTTP ' + (r ? r.status : 0) + ')');
  var pageUrl = r.url || rawUrl;
  var body = r.text() || '';

  var lsm = /var\s+list_stream\s*=\s*(\[\[[\s\S]*?\]\]);/.exec(body);
  if (lsm) {
    try {
      var groups = JSON.parse(lsm[1].replace(/\\\//g, '/'));
      var cands = [], seen = {};
      for (var gi = 0; gi < groups.length; gi++) {
        var g = groups[gi];
        if (!Array.isArray(g)) continue;
        for (var ci = 0; ci < g.length; ci++) {
          var cu = C.fix(g[ci]);
          if (cu && !seen[cu]) { seen[cu] = true; cands.push(cu); }
        }
      }
      // Prioritize type/5 then type/8 then others
      cands.sort(function (a, b) {
        var pa = /\/type\/5\//.test(a) ? 0 : (/\/type\/8\//.test(a) ? 1 : 2);
        var pb = /\/type\/5\//.test(b) ? 0 : (/\/type\/8\//.test(b) ? 1 : 2);
        return pa - pb;
      });
      for (var k = 0; k < cands.length && k < 8; k++) {
        var track = tryChannel(cands[k], pageUrl);
        if (track) return Response.success(track);
      }
    } catch (e) {}
  }

  var fallback = X.track(rawUrl);
  if (fallback && fallback.code === 0 && fallback.data && fallback.data.type !== 'webview') return fallback;
  return Response.error('Trận đấu chưa bắt đầu hoặc luồng phát trực tiếp hiện không khả dụng');
}
