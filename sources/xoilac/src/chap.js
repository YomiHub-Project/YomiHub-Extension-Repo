load('config.js');
load('lib_common.js');
load('lib_generic.js');

var IOS_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

function execute(url) {
  var rawUrl = String(url || '').trim();
  if (!rawUrl) return X.servers(url);
  try {
    var r = C.get(rawUrl, { headers: { 'User-Agent': IOS_UA, 'Referer': BASE_URL + '/' } });
    if (r && r.ok) {
      var body = r.text() || '';
      var lsm = /var\s+list_stream\s*=\s*(\[\[[\s\S]*?\]\]);/.exec(body);
      if (lsm) {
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
        if (cands.length) {
          cands.sort(function (a, b) {
            var pa = /\/type\/5\//.test(a) ? 0 : (/\/type\/8\//.test(a) ? 1 : 2);
            var pb = /\/type\/5\//.test(b) ? 0 : (/\/type\/8\//.test(b) ? 1 : 2);
            return pa - pb;
          });
          var out = [];
          for (var k = 0; k < cands.length; k++) {
            var label = 'Server ' + (k + 1);
            if (/\/type\/5\//.test(cands[k])) label = 'Server ' + (k + 1) + ' (Chính)';
            else if (/\/type\/8\//.test(cands[k])) label = 'Server ' + (k + 1) + ' (HD)';
            else if (/\/type\/7\//.test(cands[k])) label = 'Server ' + (k + 1) + ' (Dự phòng)';
            out.push({ title: label, data: cands[k] });
          }
          return Response.success(out);
        }
      }
    }
  } catch (e) {}
  return X.servers(url);
}
