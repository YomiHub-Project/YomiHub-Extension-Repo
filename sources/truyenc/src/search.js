load('config.js');
load('lib_common.js');
load('lib_generic.js');

function normTruyenc(s) {
  var t = String(s || '').toLowerCase();
  try {
    if (typeof t.normalize === 'function') {
      t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
  } catch (e) {}
  return t.replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
}

function execute(key, page) {
  if (C.isUrl(key)) return X.browse(key, page);
  var p = C.page(page);
  if (p > 1) return Response.success([], null);
  var nq = normTruyenc(key);
  if (!nq) return Response.success([], null);
  var tokens = nq.split(/\s+/).filter(function (w) { return w.length >= 2; });

  // truyenc.com/tim-kiem returns no server-side results; scan public category pages and filter
  var pages = [
    '/tim-truyen-ma',
    '/tim-truyen-ma?page=2',
    '/tim-truyen-ma?page=3',
    '/tim-truyen-18',
    '/tim-truyen-18?page=2',
    '/tim-truyen-18?page=3',
    '/tim-truyen-cuoi',
    '/tim-truyen-chua-phan-loai'
  ];
  var out = [], seen = {};
  for (var i = 0; i < pages.length; i++) {
    try {
      var doc = C.html(BASE_URL + pages[i], G.req);
      var items = X.items(doc, '');
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        if (!it || !it.link || seen[it.link]) continue;
        var hay = normTruyenc(it.name);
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
