load('config.js');
load('lib_common.js');
load('lib_generic.js');

function blUnescUrl(u) {
  return String(u || '')
    .replace(/\\u0026/g, '&')
    .replace(/\\\//g, '/')
    .replace(/&amp;/g, '&')
    .trim();
}

function blPickWatchEpisode(html) {
  var unesc = String(html || '').replace(/\\"/g, '"');
  var epM = /"episode":\{[^}]*"link":"([^"]+)"[^}]*\}/.exec(unesc);
  if (!epM || !epM[1]) return null;
  var srvM = /"server":"([^"]+)"/.exec(epM[0]);
  return {
    title: srvM && srvM[1] ? srvM[1] : 'Server chính',
    data: blUnescUrl(epM[1])
  };
}

function execute(url) {
  var raw = String(url || '');
  var cleanUrl = raw.split('#')[0];
  var epSlugM = /#ep=([^&#]+)/.exec(raw);
  var epSlug = epSlugM ? epSlugM[1] : '';
  var pathM = /\/xem-phim\/([^./?#]+)(?:\.(\d+))?/.exec(cleanUrl);
  var filmSlug = pathM ? pathM[1] : '';
  var clickedId = pathM && pathM[2] ? pathM[2] : '';

  var out = [], seen = {};
  var add = function (title, data) {
    var d = blUnescUrl(data);
    if (!d || seen[d]) return;
    seen[d] = 1;
    out.push({ title: String(title || 'Server').trim(), data: d });
  };

  // 0.1.6: lấy đủ mọi server của tập từ trang phim /phim/<slug> (mỗi server có 1 id riêng).
  if (filmSlug) {
    try {
      var fRes = C.get(BASE_URL + '/phim/' + filmSlug, G.req);
      var fHtml = (fRes && fRes.text() || '').replace(/\\"/g, '"');
      var re = /\{"id":(\d+),"name":"([^"]+)","server":"([^"]+)","slug":"([^"]+)"[^}]*\}/g;
      var m, all = [];
      while ((m = re.exec(fHtml))) {
        all.push({ id: m[1], name: m[2], server: m[3], slug: m[4] });
        if (!epSlug && clickedId && m[1] === clickedId) epSlug = m[4];
      }
      var targets = epSlug ? all.filter(function (x) { return x.slug === epSlug; }) : all;
      if (targets.length) {
        // ưu tiên server Phụ đề #1 / ssplay lên đầu để phát mặc định ổn định nhất
        targets.sort(function (a, b) {
          var pa = /phụ đề\s*#?1/i.test(a.server) ? 0 : 1;
          var pb = /phụ đề\s*#?1/i.test(b.server) ? 0 : 1;
          return pa - pb;
        });
        for (var i = 0; i < targets.length; i++) {
          var t = targets[i];
          try {
            var wRes = C.get(BASE_URL + '/xem-phim/' + filmSlug + '.' + t.id, G.req);
            var picked = blPickWatchEpisode(wRes ? wRes.text() : '');
            if (picked && picked.data) add(t.server || picked.title, picked.data);
          } catch (e2) {}
        }
      }
    } catch (e) {}
  }

  if (!out.length) {
    try {
      var r = C.get(cleanUrl, G.req);
      var p0 = blPickWatchEpisode(r ? r.text() : '');
      if (p0 && p0.data) add(p0.title, p0.data);
    } catch (e3) {}
  }

  if (out.length) return Response.success(out);
  return Response.error('BLVietsub: không tìm thấy server phát cho tập này.');
}
