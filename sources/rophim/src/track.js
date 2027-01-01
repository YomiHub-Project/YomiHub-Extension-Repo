load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

function rpDecodeAttr(s) {
  return String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'");
}

function rpCanReach(u, ua) {
  try {
    var r = fetch(u, { headers: { 'User-Agent': ua, 'Referer': BASE_URL + '/' } });
    return !!(r && r.ok);
  } catch (e) {
    return false;
  }
}

function rpStreamc(embedUrl, ua) {
  var m = /^(https?:\/\/[^\/]+)/i.exec(embedUrl);
  var embedOrigin = m ? m[1] : embedUrl;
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
  if (!r || !r.ok) return null;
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
    headers: { 'User-Agent': ua, 'Referer': embedOrigin + '/' }
  });
}

function execute(data) {
  var raw = String(data || '').trim();
  if (!raw) return Response.error('Không có URL tập phim');
  if (/^yhweb:/.test(raw)) return Response.success({ type: 'native', data: raw, headers: { 'Referer': BASE_URL + '/' } });
  var pub = PUB.track(raw);
  if (pub) return pub;
  var ua = (typeof UserAgent !== 'undefined' && UserAgent.chrome) ? UserAgent.chrome() : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

  if (/\.(m3u8|mp4)(\?|$)/i.test(raw) || /\/api\/hls\//i.test(raw)) {
    return Response.success({
      type: 'native',
      data: C.fix(raw),
      mimeType: /\.mp4(\?|$)/i.test(raw) ? 'video/mp4' : 'application/x-mpegURL',
      headers: { 'Referer': BASE_URL + '/', 'Origin': BASE_URL, 'User-Agent': ua }
    });
  }

  if (/streamc\.xyz\/embed/i.test(raw)) {
    var sc0 = rpStreamc(raw, ua);
    if (sc0) return sc0;
  }

  try {
    var doc = C.html(raw, G.req);
    var stage = doc.select('#rpArtPlayer').first();
    if (stage) {
      var m3u8 = (stage.attr('data-m3u8') || '').trim();
      var mp4 = (stage.attr('data-mp4') || '').trim();
      var relay = (stage.attr('data-relay-url') || '').trim();
      var embed = (stage.attr('data-embed-url') || '').trim();
      var cands = [];
      if (m3u8) cands.push(C.fix(m3u8));
      var rawAlt = rpDecodeAttr(stage.attr('data-alt-sources'));
      if (rawAlt) {
        try {
          var alts = JSON.parse(rawAlt);
          for (var i = 0; i < (alts ? alts.length : 0); i++) {
            if (alts[i] && alts[i].m3u8) cands.push(C.fix(alts[i].m3u8));
            if (alts[i] && alts[i].relay) cands.push(C.fix(alts[i].relay));
          }
        } catch (e) {}
      }
      if (relay) cands.push(C.fix(relay));
      if (mp4) cands.push(C.fix(mp4));

      for (var j = 0; j < cands.length; j++) {
        var cand = cands[j];
        if (!cand) continue;
        if (j === cands.length - 1 || rpCanReach(cand, ua)) {
          return Response.success({
            type: 'native',
            data: cand,
            mimeType: /\.mp4(\?|$)/i.test(cand) ? 'video/mp4' : 'application/x-mpegURL',
            headers: { 'Referer': BASE_URL + '/', 'Origin': BASE_URL, 'User-Agent': ua }
          });
        }
      }
      if (embed) return X.track(C.fix(embed), 1, raw);
    }

    var emIf = doc.select('#rpEmbedStage iframe[src], iframe[src*="streamc.xyz"]').first();
    if (emIf && emIf.attr('src')) {
      var emSrc = C.fix(emIf.attr('src'));
      if (/streamc\.xyz\/embed/i.test(emSrc)) {
        var sc = rpStreamc(emSrc, ua);
        if (sc) return sc;
      }
      return X.track(emSrc, 1, raw);
    }
  } catch (e) {}

  return X.track(raw);
}
