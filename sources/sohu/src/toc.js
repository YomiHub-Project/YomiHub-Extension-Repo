load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  if (String(url).indexOf('/xtopic/') >= 0) {
    var doc = C.html(url, G.req);
    var els = doc.select("a[href*='/a/']");
    var out = [], seen = {};
    for (var i = 0; i < els.size(); i++) {
      var a = els.get(i);
      var href = C.fix(a.attr('href') || '');
      href = href.replace(/^https?:\/\/(?:www|m)\.sohu\.com\/a\//i, BASE_URL + '/a/').replace(/[?#].*$/, '');
      if (!/\/a\/\d+_\d+/.test(href) || seen[href]) continue;
      seen[href] = 1;
      var name = a.text().replace(/\s+/g, ' ').trim() || ('文章 ' + (out.length + 1));
      out.push({ name: name, url: href, host: BASE_URL });
    }
    if (out.length) return Response.success(out);
  }
  return X.toc(url);
}
