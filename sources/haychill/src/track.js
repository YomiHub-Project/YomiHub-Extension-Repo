load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

function hcStreamc(embedUrl) {
  var m = /^(https?:\/\/[^\/]+)/i.exec(embedUrl);
  var embedOrigin = m ? m[1] : embedUrl;
  var ua = (typeof UserAgent !== 'undefined' && UserAgent.chrome) ? UserAgent.chrome() : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
  var r = fetch(embedUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': ua,
      'Origin': embedOrigin,
      'Referer': embedUrl
    },
    body: JSON.stringify({
      action: 'bootstrap',
      referrer: BASE_URL + '/',
      frame_origins: [BASE_URL],
      request_grant: true,
      playlist_format: 'hls',
      pretty_url: true,
      path_chunks: true,
      bootstrap_format: 'json'
    })
  });
  if (!r) return null;
  if (r.status === 403 && /native_unsupported/i.test(String(r.text() || ''))) {
    return Response.error('Trình phát embed streamc.xyz chỉ nhận trình duyệt (native_unsupported)');
  }
  if (!r.ok) return null;
  var json = null;
  try { json = r.json(); } catch (e) { return null; }
  var playlist = json && json.preissued && json.preissued.playlist;
  if (!playlist) {
    if (json && json.turnstileEnabled) return Response.error('Server này bật Cloudflare Turnstile — chọn server khác');
    return null;
  }
  return Response.success({
    type: 'native',
    data: playlist,
    host: embedOrigin,
    mimeType: 'application/x-mpegURL',
    http2: true,
    headers: {
      'User-Agent': ua,
      'Referer': embedOrigin + '/'
    }
  });
}

function execute(data) {
  var url = String(data || '').trim();
  if (!url) return Response.error('Link trống');
  var pub = PUB.track(url);
  if (pub) return pub;
  if (/streamc\.xyz\/embed/i.test(url)) {
    var sc = hcStreamc(url);
    if (sc) return sc;
  }
  try {
    var doc = C.html(url, G.req);
    var ifrs = doc.select('iframe[src], iframe[data-src]');
    for (var i = 0; i < ifrs.size(); i++) {
      var s = C.fix(ifrs.get(i).attr('src') || ifrs.get(i).attr('data-src'));
      if (s && /streamc\.xyz\/embed/i.test(s)) {
        var sc2 = hcStreamc(s);
        if (sc2) return sc2;
      }
    }
  } catch (e) {}
  return X.track(url);
}
