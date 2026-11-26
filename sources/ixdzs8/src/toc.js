load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var m = /\/read\/(\d+)/.exec(String(url || ''));
  if (m) {
    try {
      var bid = m[1];
      var doc = C.html(BASE_URL + '/novel/html', {
        method: 'POST',
        headers: {
          'User-Agent': 'okhttp/4.12.0',
          'Content-Type': 'application/x-www-form-urlencoded',
          'Referer': C.fix(url)
        },
        body: 'bid=' + encodeURIComponent(bid)
      });
      var els = doc.select('a[href*="/read/"]');
      if (els.size()) {
        var list = [], seen = {};
        for (var i = 0; i < els.size(); i++) {
          var a = els.get(i);
          var href = a.attr('href');
          if (!href || seen[href]) continue;
          seen[href] = 1;
          var name = (a.text() || a.attr('title') || '').trim();
          if (name) list.push({ name: name, url: C.fix(href), host: BASE_URL });
        }
        if (list.length) return Response.success(list);
      }
    } catch (e) {}
  }
  return X.toc(url);
}
