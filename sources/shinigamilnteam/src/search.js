load('config.js');
load('lib_common.js');
load('lib_generic.js');

function normShini(s) {
  var t = String(s || '').toLowerCase();
  try {
    if (typeof t.normalize === 'function') {
      t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
  } catch (e) {}
  return t.replace(/đ/g, 'd').replace(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff\u4e00-\u9fff\uac00-\ud7af]+/g, ' ').trim();
}

function execute(key, page) {
  if (C.isUrl(key)) {
    var p0 = C.page(page);
    if (p0 > 1) return Response.success([], null);
    var res0 = X.browse(key, 1);
    if (res0) res0.data2 = null;
    return res0;
  }
  var p = C.page(page);
  if (p > 1) return Response.success([], null);
  var nq = normShini(key);
  if (!nq) return Response.success([], null);
  var tokens = nq.split(/\s+/).filter(function (w) { return w.length >= 2; });

  // shinigamilnteam.com/tim-kiem only embeds Google CSE; scan public catalog pages and filter
  var urls = ['/', '/tieu-thuyet', '/tu-sang-tac'];
  var out = [], seen = {};
  for (var i = 0; i < urls.length; i++) {
    try {
      var doc = C.html(BASE_URL + urls[i], G.req);
      var items = X.items(doc, '');
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        if (!it || !it.link || seen[it.link]) continue;
        var hay = normShini(it.name);
        var hit = hay.indexOf(nq) >= 0;
        if (!hit && tokens.length) {
          hit = true;
          for (var ti = 0; ti < tokens.length; ti++) {
            if (hay.indexOf(tokens[ti]) < 0) { hit = false; break; }
          }
        }
        if (hit) { seen[it.link] = 1; out.push(it); }
      }
    } catch (e) {}
  }
  return Response.success(out, null);
}
