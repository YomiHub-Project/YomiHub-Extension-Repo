load('config.js');
load('lib_common.js');
load('lib_generic.js');

function whOrigin(u) {
  var m = /^https?:\/\/[^/?#]+/i.exec(String(u || ''));
  return m ? m[0] : BASE_URL;
}

function whDecodeMediaUrl(s) {
  s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  var x = C.b64dec(s), k = 13, r = '';
  for (var i = 0; i < x.length; i++) {
    r += String.fromCharCode(x.charCodeAt(i) ^ ((k + i % 17) & 255));
  }
  return C.b64dec(r.split('').reverse().join(''));
}

function whCheckStream(streamUrl, refUrl, ua) {
  try {
    var hdrs = { 'User-Agent': ua, 'Referer': refUrl, 'Range': 'bytes=0-63' };
    var r = fetch(streamUrl, { headers: hdrs });
    return !!(r && r.status >= 200 && r.status < 400);
  } catch (e) {
    return false;
  }
}

function whFromAlt(altUrl, epUrl, ua) {
  var r = C.get(altUrl, { headers: { 'Referer': epUrl, 'User-Agent': ua } });
  var html = r ? (r.text() || '') : '';
  var m = /whVjsSources\s*=\s*(\[[\s\S]*?\]);/.exec(html);
  if (m && m[1]) {
    try {
      var arr = JSON.parse(m[1]);
      var cands = [];
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        if (!it || !it.file) continue;
        var dec = whDecodeMediaUrl(it.file);
        if (!dec || !/^https?:\/\//i.test(dec)) continue;
        if (it.selected) cands.unshift(dec); else cands.push(dec);
      }
      for (var j = 0; j < cands.length; j++) {
        if (whCheckStream(cands[j], altUrl, ua)) {
          return Response.success({
            type: 'native',
            data: cands[j],
            mimeType: /\.m3u8(?:[?#]|$)/i.test(cands[j]) ? 'application/x-mpegURL' : 'video/mp4',
            headers: { 'Referer': altUrl, 'Origin': whOrigin(altUrl), 'User-Agent': ua }
          });
        }
      }
    } catch (e) {}
  }
  var s = X.sniff(html);
  if (s && whCheckStream(s, altUrl, ua)) return X.nativeTrack(s, altUrl, ua);
  return null;
}

function execute(data) {
  var rawUrl = String(data || '').trim();
  if (!rawUrl) return Response.error('Không có URL tập phim');
  var ua = (typeof UserAgent !== 'undefined' && UserAgent.chrome)
    ? UserAgent.chrome()
    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

  try {
    if (/\/player-alt\//i.test(rawUrl)) {
      var aDirect = whFromAlt(rawUrl, BASE_URL + '/', ua);
      if (aDirect) return aDirect;
      return Response.error('Server 2 (Alt) không trả luồng phát');
    }
    if (/\/player\//i.test(rawUrl)) {
      var pDirect = X.track(rawUrl, 1, BASE_URL + '/');
      if (pDirect && pDirect.code === 0 && pDirect.data && pDirect.data.data) {
        if (whCheckStream(pDirect.data.data, rawUrl, ua)) return pDirect;
      }
      return Response.error('Server 1 không trả luồng phát');
    }
    var epRes = C.get(rawUrl, { headers: { 'Referer': BASE_URL + '/', 'User-Agent': ua } });
    var epHtml = epRes ? (epRes.text() || '') : '';
    var doc = Html.parse(epHtml, rawUrl);
    var ifr = doc.select('iframe#search_iframe, iframe[data-primary-player-url]').first();
    var primaryUrl = ifr ? (ifr.attr('data-primary-player-url') || ifr.attr('src')) : '';
    var altUrl = ifr ? ifr.attr('data-alternate-player-url') : '';

    if (primaryUrl) {
      var pUrl = C.fix(primaryUrl);
      var pr = X.track(pUrl, 1, rawUrl);
      if (pr && pr.code === 0 && pr.data && pr.data.data) {
        if (whCheckStream(pr.data.data, pUrl, ua)) return pr;
      }
    }
    if (altUrl) {
      var aRes = whFromAlt(C.fix(altUrl), rawUrl, ua);
      if (aRes) return aRes;
    }
  } catch (e) {}

  return X.track(rawUrl);
}
