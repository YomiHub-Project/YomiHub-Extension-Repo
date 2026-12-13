load('config.js');
load('lib_common.js');
load('lib_generic.js');

function monkeydUnescapeCss(s) {
  return String(s || '').replace(/\\([0-9a-fA-F]{1,6})\s?/g, function(_, hex) {
    try { return String.fromCharCode(parseInt(hex, 16)); } catch (e) { return _; }
  }).replace(/\\(.)/g, '$1');
}

function execute(url) {
  var u = X.url(url);
  var r = C.check(C.get(u, G.req), u);
  var raw = r.text() || '';
  var doc = Html.parse(raw, u);

  var cssMap = {};
  var reStyle = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  var sm;
  while ((sm = reStyle.exec(raw)) !== null) {
    var css = sm[1] || '';
    var reRule = /\.([A-Za-z0-9_-]+)\s*:{1,2}before\s*\{\s*content\s*:\s*(['"])((?:\\.|(?!\2)[\s\S])*?)\2/g;
    var rm;
    while ((rm = reRule.exec(css)) !== null) {
      cssMap[rm[1]] = monkeydUnescapeCss(rm[3]);
    }
  }

  doc.select('.actcl, #spf-img, script, style, ins, iframe').remove();
  var el = doc.select('.actac').first() || doc.select('#chapter-content-render').first() || doc.select('#chapter-content').first() || doc.select('.chapter-content').first();
  if (!el) return X.text(url);

  var html = el.html() || '';
  html = html.replace(/<span\b[^>]*\bclass\s*=\s*(['"])([^'"]+)\1[^>]*>\s*<\/span>/gi, function(m, q, clsList) {
    var parts = clsList.split(/\s+/);
    for (var i = 0; i < parts.length; i++) {
      if (Object.prototype.hasOwnProperty.call(cssMap, parts[i])) {
        return cssMap[parts[i]];
      }
    }
    return m;
  });

  var clean = C.cleanContent(html);
  if (!clean || clean.replace(/<[^>]+>/g, '').replace(/\s+/g, '').length < 40) {
    return X.text(url);
  }
  return Response.success(clean);
}
