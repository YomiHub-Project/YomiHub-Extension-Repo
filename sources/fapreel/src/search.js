load('config.js');
load('lib_common.js');
load('lib_generic.js');

function findSlug(q) {
  if (!q || q.length < 2) return '';
  try {
    var res = C.get(BASE_URL + '/search.php?q=' + encodeURIComponent(q));
    if (res && res.ok) {
      var arr = JSON.parse(res.text());
      if (Array.isArray(arr)) {
        for (var i = 0; i < arr.length; i++) {
          if (arr[i] && arr[i].s && Number(arr[i].c || 0) > 0) return String(arr[i].s);
        }
        for (var j = 0; j < arr.length; j++) {
          if (arr[j] && arr[j].s) {
            var chk = C.get(BASE_URL + '/reels/' + arr[j].s);
            if (chk && chk.ok) return String(arr[j].s);
          }
        }
      }
    }
  } catch (e) {}
  return '';
}

function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  key = String(key || '').trim();
  if (!key) return X.browse('/', page);

  var slug = findSlug(key);
  if (!slug) {
    var words = key.split(/\s+/);
    if (words.length > 1 && words[0].length >= 2) slug = findSlug(words[0]);
  }
  if (!slug) {
    var cand = key.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    if (cand) {
      try {
        var checkRes = C.get(BASE_URL + '/reels/' + cand);
        if (checkRes && checkRes.ok) slug = cand;
      } catch (e2) {}
    }
  }
  if (!slug) return Response.success([], '');
  return X.browse('/reels/' + slug, page);
}
