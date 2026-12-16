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

function matchQuery(title, desc, nq, core, tokens) {
  var hay = normText(title + ' ' + desc);
  if (!hay) return false;
  if (hay.indexOf(nq) >= 0) return true;
  if (core && core.length >= 4 && hay.indexOf(core) >= 0) return true;
  if (!tokens.length) return false;
  var hits = 0;
  for (var i = 0; i < tokens.length; i++) {
    if (hay.indexOf(tokens[i]) >= 0) hits++;
  }
  return hits === tokens.length || (tokens.length >= 4 && hits >= Math.ceil(tokens.length * 0.75));
}

function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var p = C.page(page);
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');

  // 1. Try Viblo's official /v2/search/posts endpoint first
  try {
    var v2 = C.json(BASE_URL + '/v2/search/posts?q=' + C.enc(q) + '&page=' + p, {
      headers: { 'Accept': 'application/json' }
    });
    var v2List = Array.isArray(v2) ? v2 : (v2 && Array.isArray(v2.data) ? v2.data : []);
    if (v2List.length) {
      var mapped = [];
      for (var i = 0; i < v2List.length; i++) {
        var it = v2List[i];
        if (!it || !it.title) continue;
        var link = it.url || (it.slug ? '/p/' + it.slug : '');
        if (!link) continue;
        mapped.push({
          name: String(it.title).trim(),
          link: C.fix(link),
          cover: it.thumbnail_url ? C.fix(it.thumbnail_url) : '',
          description: (it.user && it.user.data && it.user.data.name) ? String(it.user.data.name).trim() : '',
          host: BASE_URL
        });
      }
      if (mapped.length) {
        var pg = v2 && v2.meta && v2.meta.pagination;
        var more = pg ? (pg.current_page < pg.total_pages) : (mapped.length >= 15);
        return Response.success(mapped, C.next(more, p));
      }
    }
  } catch (e) {}

  // 2. Fallback when /v2/search returns empty: scan public Viblo posts API
  if (p > 1) return Response.success([], '');
  var nq = normText(q);
  if (!nq) return Response.success([], '');
  var core = normText(q.split(/\s+-\s+|:/)[0]);
  var rawTokens = nq.split(/\s+/);
  var tokens = [];
  for (var ti = 0; ti < rawTokens.length; ti++) {
    if (rawTokens[ti].length >= 2) tokens.push(rawTokens[ti]);
  }

  var out = [], seen = {};
  for (var ap = 1; ap <= 3 && out.length < 20; ap++) {
    var res = C.json('https://api.viblo.asia/posts?limit=100&page=' + ap, {
      headers: { 'Accept': 'application/json' }
    });
    var arr = (res && Array.isArray(res.data)) ? res.data : [];
    if (!arr.length) break;
    for (var j = 0; j < arr.length; j++) {
      var post = arr[j];
      if (!post || !post.title) continue;
      var u = post.url || (post.slug ? BASE_URL + '/p/' + post.slug : '');
      if (!u || seen[u]) continue;
      if (matchQuery(post.title, post.contents_short || '', nq, core, tokens)) {
        seen[u] = 1;
        var exact = normText(post.title).indexOf(nq) >= 0 ? 1 : 0;
        out.push({
          _exact: exact,
          name: String(post.title).trim(),
          link: C.fix(u),
          cover: post.thumbnail_url ? C.fix(post.thumbnail_url) : '',
          description: (post.user && post.user.data && post.user.data.name) ? String(post.user.data.name).trim() : '',
          host: BASE_URL
        });
      }
    }
  }
  out.sort(function (a, b) { return b._exact - a._exact; });
  for (var k = 0; k < out.length; k++) delete out[k]._exact;
  return Response.success(out, '');
}
