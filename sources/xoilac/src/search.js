load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var p = C.page(page);
  if (p > 1) return Response.success([], '');
  var q = xlNorm(String(key || '').trim());
  var doc = C.html(BASE_URL + '/', G.req);
  var all = xlParseMatches(doc);
  if (!q) return Response.success(all, '');
  var words = q.split(/\s+/).filter(function (w) { return w.length > 0; });
  var matched = all.filter(function (it) {
    var hay = xlNorm(it.name + ' ' + it.description);
    if (hay.indexOf(q) >= 0) return true;
    var hits = 0;
    for (var i = 0; i < words.length; i++) {
      if (hay.indexOf(words[i]) >= 0) hits++;
    }
    return words.length > 0 && hits === words.length;
  });
  return Response.success(matched, '');
}
