load('config.js');
load('lib_common.js');
load('lib_generic.js');

function fixDoubleUrl(u) {
  var s = String(u || '').trim();
  s = s.replace(/^https?:\/\/[^\/]+(?=https?:\/\/)/i, '');
  return C.fix(s);
}

function execute(url) {
  var doc = C.html(url, G.req);
  var name = X.pick(doc, G.d_title || 'h1 || meta[property=og:title]@content');
  var coverRaw = X.pick(doc, G.d_cover || 'meta[property=og:image]@content || img@img');
  var cover = fixDoubleUrl(coverRaw);
  var author = X.pick(doc, "a[href*='/tac-gia/']");
  var desc = X.pick(doc, G.d_desc || 'meta[property=og:description]@content || meta[name=description]@content');
  var genres = [], seen = {};
  var gEls = doc.select("a[href*='/tim-kiem?tags=']");
  for (var i = 0; i < gEls.size(); i++) {
    var a = gEls.get(i);
    var gt = String(a.text() || '').replace(/\s+/g, ' ').trim();
    var gh = C.fix(a.attr('href'));
    if (!gt || !gh || seen[gh] || gt.length > 40) continue;
    seen[gh] = 1;
    genres.push({ title: gt, input: gh, script: 'search.js' });
  }
  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    detail: '',
    ongoing: true,
    genres: genres,
    host: BASE_URL
  });
}
