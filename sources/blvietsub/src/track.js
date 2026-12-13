load('config.js');
load('lib_common.js');
load('lib_generic.js');

function blUnpack(code) {
  var m = /eval\(function\(p,a,c,k,e,[dr]\)\{[\s\S]*?\}\('([\s\S]*?)',(\d+),(\d+),'([^']*)'\.split\('\|'\)/.exec(code);
  if (!m) return '';
  var p = m[1], a = parseInt(m[2], 10), c = parseInt(m[3], 10), k = m[4].split('|');
  var enc = function (n) {
    return (n < a ? '' : enc(parseInt(n / a, 10))) + ((n = n % a) > 35 ? String.fromCharCode(n + 29) : n.toString(36));
  };
  var dict = {};
  while (c--) dict[enc(c)] = k[c] || enc(c);
  return p.replace(/\b\w+\b/g, function (w) { return dict[w] || w; });
}

function blOrigin(u) {
  var m = /^https?:\/\/[^/?#]+/i.exec(String(u || ''));
  return m ? m[0] : BASE_URL;
}

function blFromSsplay(embedUrl, ua) {
  var r = C.get(embedUrl, { headers: { 'Referer': BASE_URL + '/', 'User-Agent': ua } });
  var html = r ? (r.text() || '') : '';
  if (/cf-turnstile|Just a moment/i.test(html)) {
    throw new Error('CLOUDFLARE: trình phát ' + embedUrl + ' yêu cầu xác minh Turnstile. Mở bằng WebView trong ứng dụng.');
  }
  var emOrigin = blOrigin(embedUrl);
  var scripts = html.match(/eval\(function\(p,a,c,k,e,[\s\S]*?<\/script>/gi) || [];
  for (var i = 0; i < scripts.length; i++) {
    var up = blUnpack(scripts[i]);
    if (!up) continue;
    var um = /unescape\(["']([^"']+)["']\)/.exec(up);
    var dec = um ? unescape(um[1]) : up;
    var sm = /sources\s*:\s*\[\s*\{\s*["']?file["']?\s*:\s*["']([^"']+)["']/.exec(dec);
    if (sm && sm[1]) {
      var file = sm[1];
      if (file.indexOf('//') === 0) file = 'https:' + file;
      else if (file.indexOf('http') !== 0) file = emOrigin + (file.charAt(0) === '/' ? '' : '/') + file;
      return Response.success({
        type: 'native',
        data: file,
        mimeType: /\.mp4(?:[?#]|$)/i.test(file) ? 'video/mp4' : 'application/x-mpegURL',
        headers: {
          'Referer': embedUrl,
          'Origin': emOrigin,
          'User-Agent': ua
        }
      });
    }
    var m3 = X.sniff(dec);
    if (m3) {
      return Response.success({
        type: 'native',
        data: m3,
        mimeType: /\.mp4(?:[?#]|$)/i.test(m3) ? 'video/mp4' : 'application/x-mpegURL',
        headers: { 'Referer': embedUrl, 'Origin': emOrigin, 'User-Agent': ua }
      });
    }
  }
  return null;
}

function execute(data) {
  var target = String(data || '').trim();
  if (!target) return Response.error('Không có URL tập phim');
  var ua = (typeof UserAgent !== 'undefined' && UserAgent.chrome) ? UserAgent.chrome() : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

  try {
    if (/ssplay\.top\//i.test(target)) {
      var ssRes = blFromSsplay(target, ua);
      if (ssRes) return ssRes;
    }

    if (/\/xem-phim\//i.test(target)) {
      var r = C.get(target, G.req);
      var html = r ? (r.text() || '') : '';
      var unesc = html.replace(/\\"/g, '"');
      var epM = /"episode":\{[^}]*"link":"([^"]+)"[^}]*\}/.exec(unesc);
      if (epM && epM[1]) {
        var embedUrl = epM[1];
        if (/ssplay\.top\//i.test(embedUrl)) {
          var ssRes2 = blFromSsplay(embedUrl, ua);
          if (ssRes2) return ssRes2;
        }
        return X.track(embedUrl, 1, target);
      }
    }
  } catch (e) {
    if (/CLOUDFLARE:|ĐĂNG NHẬP:/i.test(String(e && e.message))) throw e;
  }

  return X.track(target);
}
