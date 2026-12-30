load('config.js');
load('vtv.js');

function execute(data) {
  var slug = String(data || '').trim();
  if (!slug) return Response.error('Không tìm thấy kênh');

  var res = fetch(VTV.API + '/live-channel/v21.0/playback/source', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': VTV.UA,
      'Referer': BASE_URL + '/',
      'Origin': BASE_URL
    },
    body: JSON.stringify({
      channelId: slug,
      platform: 'web',
      appVersion: '1.0.0'
    })
  });

  if (!res.ok) return Response.error('VTV Go Playback HTTP ' + res.status);
  var j = res.json();
  if (!j || !j.data || !j.data.sourceModes) {
    return Response.error('Không lấy được luồng phát: ' + ((j && j.error && j.error.message) || 'Lỗi phát'));
  }

  var modes = j.data.sourceModes.slice();
  modes.sort(function (a, b) { return (a && a.isVip ? 1 : 0) - (b && b.isVip ? 1 : 0); });
  var candidates = [];
  var seen = {};
  for (var m = 0; m < modes.length; m++) {
    var ms = (modes[m] && modes[m].multiSource) || [];
    for (var s = 0; s < ms.length; s++) {
      var sources = (ms[s] && ms[s].sources) || [];
      for (var k = 0; k < sources.length; k++) {
        var u = sources[k] && sources[k].url;
        if (u && !seen[u]) {
          seen[u] = 1;
          candidates.push(u);
        }
      }
    }
  }

  if (!candidates.length) return Response.error('Kênh hiện không có luồng phát');

  var tracks = [];
  for (var i = 0; i < candidates.length; i++) {
    try {
      var chk = fetch(candidates[i], {
        headers: {
          'User-Agent': VTV.UA,
          'Referer': BASE_URL + '/',
          'Origin': BASE_URL
        }
      });
      if (chk && chk.ok && (chk.text() || '').indexOf('#EXTM3U') >= 0) {
        tracks.push({
          type: 'native',
          data: candidates[i],
          quality: tracks.length === 0 ? 'Trực tiếp HLS' : ('Trực tiếp HLS (CDN ' + (tracks.length + 1) + ')'),
          host: BASE_URL,
          mimeType: 'application/x-mpegURL',
          headers: {
            'User-Agent': VTV.UA,
            'Referer': BASE_URL + '/',
            'Origin': BASE_URL
          }
        });
      }
    } catch (e) {}
  }
  if (!tracks.length) {
    return Response.success({
      type: 'native',
      data: candidates[0],
      quality: 'Trực tiếp HLS',
      host: BASE_URL,
      mimeType: 'application/x-mpegURL',
      headers: {
        'User-Agent': VTV.UA,
        'Referer': BASE_URL + '/',
        'Origin': BASE_URL
      }
    });
  }
  return Response.success(tracks.length === 1 ? tracks[0] : tracks);
}
