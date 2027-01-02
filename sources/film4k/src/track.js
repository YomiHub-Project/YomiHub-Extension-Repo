load('config.js');
load('lib_common.js');
load('lib_public.js');
// Danh sách gốc có tới hơn 20 tiếng lồng, tiếng đặt sẵn có khi là tiếng Bengal. Ở đây chỉ giữ một luồng hình, đặt sẵn đúng tiếng cần nghe,
// và đưa phụ đề Việt, Anh ra thành tệp riêng vì trình phát không đọc phụ đề nằm trong danh sách.
function f4Stream(url, want) {
  var lines = String(C.get(url, { headers: { Referer: BASE_URL + '/' } }).text() || '').split('\n'), i, l, out = ['#EXTM3U', '#EXT-X-VERSION:7'], subs = [];
  var full = function (u) { return /^https?:/.test(u) ? u : BASE_URL + (u.charAt(0) === '/' ? '' : '/') + u; };
  var attr = function (s, k) { var m = new RegExp('[:,]' + k + '=(?:"([^"]*)"|([^,]*))').exec(s); return m ? m[1] || m[2] || '' : ''; };
  for (i = 0; i < lines.length && !/^#EXT-X-STREAM-INF/.test(lines[i]); i++) {}
  if (i >= lines.length - 1) return { data: url, subs: [] };
  var inf = lines[i].trim(), video = full(lines[i + 1].trim()), group = attr(inf, 'AUDIO'), audio = [], pick = -1, have = {};
  for (i = 0; i < lines.length; i++) {
    l = lines[i].trim();
    if (/^#EXT-X-MEDIA:.*TYPE=AUDIO/.test(l) && attr(l, 'GROUP-ID') === group && attr(l, 'URI')) {
      if (pick < 0 && attr(l, 'LANGUAGE') === want) pick = audio.length;
      audio.push(l);
    }
    var lang = /^#EXT-X-MEDIA:.*TYPE=SUBTITLES/.test(l) ? attr(l, 'LANGUAGE') : '';
    if (/^(?:vie|vi|eng|en)$/.test(lang) && !have[lang] && !/FORCED=YES/.test(l)) have[lang] = full(attr(l, 'URI'));
  }
  for (i = 0; pick < 0 && i < audio.length; i++) if (/DEFAULT=YES/.test(audio[i])) pick = i;
  for (i = 0; i < audio.length; i++) out.push(audio[i].replace(/,(?:DEFAULT|AUTOSELECT)=\w+/g, '').replace(/URI="([^"]+)"/, function (x, u) { return 'URI="' + full(u) + '"'; }) + (i === pick ? ',DEFAULT=YES,AUTOSELECT=YES' : ',DEFAULT=NO,AUTOSELECT=NO'));
  out.push(inf.replace(/,SUBTITLES="[^"]*"/, ''), video);
  [['vie', 'vi', 'Tiếng Việt'], ['eng', 'en', 'English']].forEach(function (x) {
    var u = have[x[0]] || have[x[1]];
    if (!u) return;
    try {
      // mỗi phụ đề là danh sách chỉ có một tệp .vtt
      var f = String(C.get(u, { headers: { Referer: BASE_URL + '/' } }).text() || '').split('\n').filter(function (v) { return v.trim() && v.charAt(0) !== '#'; });
      if (f.length === 1) subs.push({ data: full(f[0].trim()), label: x[2] });
    } catch (e) {}
  });
  return { data: 'data:application/vnd.apple.mpegurl;base64,' + PUB.b64(out.join('\n') + '\n'), subs: subs };
}
function execute(data) {
  var headers = { 'User-Agent': UserAgent.chrome(), 'Referer': BASE_URL + '/' };
  if (/^yhweb:/.test(data)) return Response.success({ type: 'native', data: data, headers: headers });
  if (/\/api\/hls\//.test(data)) {
    var own = f4Stream(data.replace(/#.*$/, ''), (/#a=(\w+)/.exec(data) || [])[1] || '');
    return Response.success({ type: 'native', data: own.data, host: BASE_URL, mimeType: 'application/x-mpegURL', http2: true, inPng: true, subtitles: own.subs, headers: headers });
  }
  return PUB.track(data) || Response.success({ type: 'native', data: data, host: BASE_URL, mimeType: 'application/x-mpegURL', headers: headers });
}
