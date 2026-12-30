load('config.js');
load('lib_common.js');
load('lib_generic.js');

function pathFor(item) {
  if (!item || !item.s) return '';
  return item.t === 'creator' ? ('/reels/creator/' + item.s) : ('/reels/' + item.s);
}

function findPath(q) {
  if (!q || q.length < 2) return '';
  try {
    var res = C.get(BASE_URL + '/search.php?q=' + encodeURIComponent(q));
    if (res && res.ok) {
      var arr = JSON.parse(res.text());
      if (Array.isArray(arr)) {
        var ql = q.toLowerCase();
        for (var e = 0; e < arr.length; e++) {
          if (arr[e] && arr[e].s && String(arr[e].n || '').toLowerCase() === ql) {
            var ep = pathFor(arr[e]);
            var ec = C.get(BASE_URL + ep);
            if (ec && ec.ok && /article\s+class="reel"/i.test(ec.text() || '')) return ep;
          }
        }
        for (var i = 0; i < arr.length; i++) {
          if (arr[i] && arr[i].s && Number(arr[i].c || 0) > 0) return pathFor(arr[i]);
        }
        for (var j = 0; j < arr.length; j++) {
          var p = pathFor(arr[j]);
          if (p) {
            var chk = C.get(BASE_URL + p);
            if (chk && chk.ok && /article\s+class="reel"/i.test(chk.text() || '')) return p;
          }
        }
      }
    }
  } catch (e) {}
  return '';
}

function execute(key, page) {
  if (C.isUrl(key)) {
    var u = String(key).replace(/\[.*?\]/g, '');
    return X.browse(u + (/[?&]page=/.test(u) ? '' : '[?page={p}]'), page);
  }
  key = String(key || '').trim();
  if (!key) return X.browse('/', page);

  var target = findPath(key);
  if (!target) {
    var words = key.split(/\s+/);
    if (words.length > 1 && words[0].length >= 2) target = findPath(words[0]);
  }
  if (!target) {
    var cand = key.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    if (cand) {
      try {
        var checkRes = C.get(BASE_URL + '/reels/' + cand);
        if (checkRes && checkRes.ok && /article\s+class="reel"/i.test(checkRes.text() || '')) target = '/reels/' + cand;
      } catch (e2) {}
    }
  }
  if (!target) return Response.success([], '');
  return X.browse(target + '[?page={p}]', page);
}
