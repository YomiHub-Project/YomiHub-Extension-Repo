load('config.js');
load('lib_common.js');
load('lib_generic.js');

function normText(s) {
  var t = String(s || '').toLowerCase();
  try {
    if (typeof t.normalize === 'function') {
      t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
  } catch (e) {}
  t = t.replace(/đ/g, 'd').replace(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff\u4e00-\u9fff]+/g, ' ').trim();
  return t;
}

function matchName(name, nq, tokens) {
  var hay = normText(name);
  if (!hay) return false;
  if (hay.indexOf(nq) >= 0) return true;
  if (!tokens.length) return false;
  for (var i = 0; i < tokens.length; i++) {
    if (hay.indexOf(tokens[i]) < 0) return false;
  }
  return true;
}

function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var p = C.page(page);
  if (p > 1) return Response.success([], '');
  var nq = normText(key);
  if (!nq) return Response.success([], '');
  var rawTokens = nq.split(/\s+/);
  var tokens = [];
  for (var ti = 0; ti < rawTokens.length; ti++) {
    if (rawTokens[ti].length >= 2) tokens.push(rawTokens[ti]);
  }

  // mangadm.me Cloudflare ignores query string on /?s= and /wp-json/wp/v2/search; scan catalog pages and filter
  var tabs = [
    '/2021/08/01/truyen-chu-dam-my/',
    '/2021/12/26/mangadm/',
    '/2020/08/30/manhua-2/',
    '/2020/08/30/manga-2/',
    '/2020/08/30/manhwa-2/'
  ];
  var out = [], seen = {};
  for (var i = 0; i < tabs.length; i++) {
    try {
      var doc = C.html(BASE_URL + tabs[i], G.req);
      var items = X.items(doc, '');
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        if (!it || !it.link || seen[it.link]) continue;
        if (matchName(it.name, nq, tokens)) {
          seen[it.link] = 1;
          out.push(it);
        }
      }
    } catch (e) {}
  }
  return Response.success(out, '');
}
