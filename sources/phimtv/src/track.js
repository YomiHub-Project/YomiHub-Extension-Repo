load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

function ptvTrim(s) { return String(s || '').replace(/^\s+|\s+$/g, ''); }
function ptvOrigin(u) {
  var m = /^https?:\/\/[^/?#]+/i.exec(String(u || ''));
  return m ? m[0] : BASE_URL;
}
function ptvVar(html, name) {
  var re = new RegExp('(?:var|let|const)\\s+' + name + '\\s*=\\s*[\'"]([^\'"]*)[\'"]');
  var m = re.exec(html);
  return m ? m[1] : '';
}

function execute(data) {
  var epUrl = ptvTrim(data);
  if (!epUrl) return Response.error('Không có URL tập phim');
  var pub = PUB.track(epUrl);
  if (pub) return pub;
  if (/^https?:\/\/[^?#]+\.m3u8/i.test(epUrl)) return X.track(epUrl); // máy chủ của kho phim công khai
  if (epUrl.indexOf('http') !== 0) {
    epUrl = BASE_URL + (epUrl.indexOf('/') === 0 ? '' : '/') + epUrl;
  }
  var ua = (typeof UserAgent !== 'undefined' && UserAgent.chrome)
    ? UserAgent.chrome()
    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';

  try {
    var epRes = C.get(epUrl, { headers: { 'Referer': BASE_URL + '/', 'User-Agent': ua } });
    var epHtml = epRes ? (epRes.text() || '') : '';
    var ifM = /<iframe[^>]+id=["']iframeStream["'][^>]+src=["']([^"']+)["']/i.exec(epHtml)
      || /<iframe[^>]+src=["']([^"']+)["']/i.exec(epHtml);
    if (!ifM || !ifM[1]) return X.track(epUrl);

    var embedUrl = ifM[1].replace(/&amp;/g, '&');
    if (embedUrl.indexOf('//') === 0) embedUrl = 'https:' + embedUrl;
    if (embedUrl.indexOf('http') !== 0) embedUrl = ptvOrigin(epUrl) + (embedUrl.charAt(0) === '/' ? '' : '/') + embedUrl;

    var emRes = C.get(embedUrl, { headers: { 'Referer': epUrl, 'User-Agent': ua } });
    var emHtml = emRes ? (emRes.text() || '') : '';
    var embedOrigin = ptvOrigin(embedUrl);

    // /embed3rd embeds <iframe id="embedIframe" src="https://cdn.../streaming3rd?..."> directly without /geturl
    var innerIfM = /<iframe[^>]+id=["']embedIframe["'][^>]+src=["']([^"']+)["']/i.exec(emHtml)
      || /<iframe[^>]+src=["']([^"']*streaming[^"']*)["']/i.exec(emHtml);
    if (innerIfM && innerIfM[1]) {
      var innerUrl = innerIfM[1].replace(/&amp;/g, '&');
      if (innerUrl.indexOf('//') === 0) innerUrl = 'https:' + innerUrl;
      if (innerUrl.indexOf('http') !== 0) innerUrl = embedOrigin + (innerUrl.charAt(0) === '/' ? '' : '/') + innerUrl;
      var innerRes = C.get(innerUrl, { headers: { 'Referer': embedOrigin + '/', 'User-Agent': ua } });
      var innerHtml = innerRes ? (innerRes.text() || '') : '';
      var m3 = X.sniff(innerHtml);
      if (m3) {
        var iOrigin = ptvOrigin(innerUrl);
        return Response.success({
          type: 'native',
          data: m3,
          mimeType: /\.mp4(?:[?#]|$)/i.test(m3) ? 'video/mp4' : 'application/x-mpegURL',
          headers: { 'Referer': iOrigin + '/', 'Origin': iOrigin, 'User-Agent': ua }
        });
      }
      return X.track(innerUrl, 1, embedUrl);
    }

    // Standard moviking/ayama embed: POST multipart/form-data to /geturl then fetch cdn/streaming
    var videoId = ptvVar(emHtml, 'videoId');
    if (!videoId) {
      var idM = /[?&]id=([a-zA-Z0-9_-]+)/.exec(embedUrl);
      videoId = idM ? idM[1] : '';
    }
    var subId = ptvVar(emHtml, 'subId');
    var web = ptvVar(emHtml, 'web') || 'phimtv2.com';
    var cdn = ptvVar(emHtml, 'cdn') || 'https://cdn5.nanani2.fun';
    var lang = ptvVar(emHtml, 'lang') || 'vi';
    var domain = ptvVar(emHtml, 'domain') || (BASE_URL + '/');
    if (!videoId) return X.track(embedUrl, 1, epUrl);

    var boundary = '----YHBoundary7MA4YWxkTrZu0gW';
    var fields = {
      renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
      id: '2a5b678c901234ef5678901234567890',
      videoId: videoId,
      domain: domain
    };
    var body = '';
    for (var k in fields) {
      if (Object.prototype.hasOwnProperty.call(fields, k)) {
        body += '--' + boundary + '\r\nContent-Disposition: form-data; name="' + k + '"\r\n\r\n' + fields[k] + '\r\n';
      }
    }
    body += '--' + boundary + '--\r\n';

    var guRes = fetch(embedOrigin + '/geturl', {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data; boundary=' + boundary,
        'Referer': embedUrl,
        'Origin': embedOrigin,
        'User-Agent': ua
      },
      body: body
    });
    if (!guRes || !guRes.ok) return X.track(embedUrl, 1, epUrl);
    var tokenData = ptvTrim(guRes.text()).replace(/^"|"$/g, '');
    if (!tokenData || tokenData.charAt(0) === '<') return X.track(embedUrl, 1, epUrl);

    var stUrl = cdn.replace(/\/+$/, '') + '/streaming?id=' + encodeURIComponent(videoId)
      + '&subId=' + encodeURIComponent(subId)
      + '&web=' + encodeURIComponent(web)
      + '&' + tokenData
      + '&cdn=' + encodeURIComponent(cdn)
      + '&lang=' + encodeURIComponent(lang);

    var stRes = C.get(stUrl, { headers: { 'Referer': embedOrigin + '/', 'User-Agent': ua } });
    var stHtml = stRes ? (stRes.text() || '') : '';

    var m3u8Url = '';
    var uConcat = /var\s+url\s*=\s*['"]([^'"]+)['"]\s*\+\s*videoId\s*\+\s*['"]([^'"]+)['"]/.exec(stHtml);
    if (uConcat) {
      m3u8Url = uConcat[1] + videoId + uConcat[2];
    } else {
      var uDirect = /var\s+url\s*=\s*['"](https?:\/\/[^'"]+)['"]/.exec(stHtml);
      if (uDirect) m3u8Url = uDirect[1];
    }
    if (!m3u8Url || /https?:\/\/No\//i.test(m3u8Url)) m3u8Url = X.sniff(stHtml);
    if (!m3u8Url || /https?:\/\/No\//i.test(m3u8Url)) return X.track(epUrl);

    var subtitles = [];
    var tracksMatch = stHtml.match(/tracks:\s*(\[[^\]]+\])/);
    if (tracksMatch) {
      try {
        var rawTracks = JSON.parse(tracksMatch[1]);
        for (var i = 0; i < rawTracks.length; i++) {
          var t = rawTracks[i];
          if (t && (t.kind === 'captions' || t.kind === 'subtitles') && t.file) {
            subtitles.push({ data: t.file, label: t.label || 'Sub' });
          }
        }
      } catch (e) {}
    }

    var cdnOrigin = ptvOrigin(cdn);
    return Response.success({
      type: 'native',
      data: m3u8Url,
      mimeType: /\.mp4(?:[?#]|$)/i.test(m3u8Url) ? 'video/mp4' : 'application/x-mpegURL',
      headers: {
        'Referer': cdnOrigin + '/',
        'Origin': cdnOrigin,
        'User-Agent': ua
      },
      subtitles: subtitles
    });
  } catch (e) {
    return X.track(epUrl);
  }
}
