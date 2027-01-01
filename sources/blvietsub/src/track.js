load('config.js');
load('lib_common.js');
load('lib_generic.js');

function blUnesc(u) {
  return String(u || '')
    .replace(/\\u0026/g, '&')
    .replace(/\\\//g, '/')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .trim();
}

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

function blNative(url, referer, ua, forceMime) {
  var isMp4 = /\.mp4(?:[?#]|$)/i.test(url) || /vkuser\.net\//i.test(url);
  var mime = forceMime || (isMp4 ? 'video/mp4' : 'application/x-mpegURL');
  return Response.success({
    type: 'native',
    data: url,
    mimeType: mime,
    headers: {
      'Referer': referer || (BASE_URL + '/'),
      'Origin': blOrigin(referer || BASE_URL),
      'User-Agent': ua
    }
  });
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
      return blNative(file, embedUrl, ua);
    }
    var m3 = X.sniff(dec);
    if (m3) return blNative(m3, embedUrl, ua);
  }
  return null;
}

function blFromRumble(embedUrl, ua) {
  var r = C.get(embedUrl, { headers: { 'Referer': BASE_URL + '/', 'User-Agent': ua } });
  var html = blUnesc(r ? (r.text() || '') : '');
  var mp4 = /https?:\/\/[^"'\s]*rumble\.cloud\/video\/[^"'\s]*\.mp4[^"'\s]*/i.exec(html);
  if (mp4 && mp4[0]) return blNative(mp4[0], embedUrl, ua);
  var hls = /https?:\/\/[^"'\s]*rumble\.cloud\/video\/[^"'\s]*(?:chunklist|playlist)\.m3u8[^"'\s]*/i.exec(html);
  if (hls && hls[0]) return blNative(hls[0], embedUrl, ua);
  return Response.error('BLVietsub: server Rumble không trả luồng video công khai.');
}

function blFromOkRu(embedUrl, ua) {
  var r = C.get(embedUrl, { headers: { 'Referer': BASE_URL + '/', 'User-Agent': ua } });
  var html = r ? (r.text() || '') : '';
  var optM = /data-options="([^"]+)"/.exec(html);
  if (!optM || !optM[1]) return Response.error('BLVietsub: server OK.ru không trả dữ liệu phát.');
  var dec = blUnesc(optM[1]);
  var hlsM = /"hlsManifestUrl"\s*:\s*"([^"]+)"/.exec(dec);
  if (hlsM && hlsM[1]) return blNative(blUnesc(hlsM[1]), embedUrl, ua, 'application/x-mpegURL');
  var rank = { full: 6, hd: 5, sd: 4, low: 3, lowest: 2, mobile: 1 };
  var best = null, bestScore = -1, re = /"name":"([^"]+)","url":"([^"]+)"/g, m;
  while ((m = re.exec(dec))) {
    var sc = rank[String(m[1]).toLowerCase()] || 0;
    if (sc > bestScore && /^https?:\/\//i.test(m[2])) { bestScore = sc; best = m[2]; }
  }
  if (best) return blNative(blUnesc(best), embedUrl, ua, 'video/mp4');
  return Response.error('BLVietsub: video trên OK.ru không khả dụng hoặc cần đăng nhập.');
}

function blFromDailymotion(embedUrl, ua) {
  var idM = /[?&]video=([a-z0-9]+)/i.exec(embedUrl) || /(?:dailymotion\.com\/(?:embed\/)?video\/|dai\.ly\/)([a-z0-9]+)/i.exec(embedUrl);
  if (!idM || !idM[1]) return Response.error('BLVietsub: không tìm thấy mã video Dailymotion.');
  var r = fetch('https://www.dailymotion.com/player/metadata/video/' + idM[1], {
    headers: { 'User-Agent': ua, 'Accept': 'application/json', 'Referer': 'https://www.dailymotion.com/' }
  });
  var m = (r && r.json()) || {};
  if (m.error) return Response.error('BLVietsub Dailymotion: ' + (m.error.title || 'Video không khả dụng'));
  var q = m.qualities || {}, src = '', mime = 'application/x-mpegURL';
  var auto = q.auto || [];
  for (var i = 0; i < auto.length && !src; i++) if (auto[i] && auto[i].url) src = auto[i].url;
  if (!src) {
    for (var k in q) {
      var arr = q[k] || [];
      for (var j = 0; j < arr.length && !src; j++) if (arr[j] && arr[j].url) { src = arr[j].url; mime = arr[j].type || mime; }
    }
  }
  if (!src) return Response.error('BLVietsub: Dailymotion không trả luồng phát khả dụng.');
  var tr = {
    type: 'native',
    data: src,
    host: 'https://www.dailymotion.com',
    mimeType: mime,
    headers: { 'User-Agent': ua, 'Referer': 'https://www.dailymotion.com/', 'Origin': 'https://www.dailymotion.com' }
  };
  var ck = /(?:^|[\s,;])(dmvk=[^;,\s]+)/.exec(String((r && r.header && r.header('set-cookie')) || ''));
  if (ck) tr.headers.Cookie = ck[1];
  return Response.success(tr);
}

function execute(data) {
  var target = blUnesc(data);
  if (!target) return Response.error('Không có URL tập phim');
  var ua = (typeof UserAgent !== 'undefined' && UserAgent.chrome) ? UserAgent.chrome() : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

  try {
    if (/ssplay\.top\//i.test(target)) {
      var ssRes = blFromSsplay(target, ua);
      if (ssRes) return ssRes;
      return Response.error('BLVietsub: không trích xuất được luồng từ ssplay.top.');
    }
    if (/rumble\.com\//i.test(target)) return blFromRumble(target, ua);
    if (/ok\.ru\//i.test(target)) return blFromOkRu(target, ua);
    if (/dailymotion\.com\/|dai\.ly\//i.test(target)) return blFromDailymotion(target, ua);
    if (/vkvideo\.ru\/|vk\.com\//i.test(target)) {
      return Response.error('BLVietsub: server VK yêu cầu đăng nhập để phát video.');
    }
    if (/abyssplayer\.com\/|hydrax/i.test(target)) {
      return Response.error('BLVietsub: server HX (AbyssPlayer) được bảo vệ, vui lòng chọn server khác.');
    }
    if (/video\.blvietsub\.[^/]+\//i.test(target)) {
      return Response.error('BLVietsub: server VN yêu cầu mở tập phim trên web để tạo phiên xem.');
    }

    if (/\/xem-phim\//i.test(target)) {
      var r = C.get(target, G.req);
      var html = (r ? (r.text() || '') : '').replace(/\\"/g, '"');
      var epM = /"episode":\{[^}]*"link":"([^"]+)"[^}]*\}/.exec(html);
      if (epM && epM[1]) return execute(epM[1]);
    }
  } catch (e) {
    if (/CLOUDFLARE:|ĐĂNG NHẬP:/i.test(String(e && e.message))) throw e;
    return Response.error('BLVietsub: ' + String(e && e.message || e));
  }

  var res = X.track(target);
  if (res && res.code === 0 && res.data && res.data.type === 'webview') {
    return Response.error('BLVietsub: server này không hỗ trợ phát trực tiếp trong ứng dụng, vui lòng chọn server khác.');
  }
  return res;
}
