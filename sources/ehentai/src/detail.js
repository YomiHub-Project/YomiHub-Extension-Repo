load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var doc = C.html(url, G.req);
  var cover = '';
  var gd1 = doc.select('#gd1').first();
  if (gd1) {
    var m = /url\(\s*['"]?([^'")\s]+)['"]?\s*\)/i.exec(String(gd1.html() || ''));
    if (m && m[1]) cover = C.fix(m[1]);
  }
  if (!cover || /ygm\.png/i.test(cover)) {
    cover = C.fix(X.pick(doc, 'meta[property=og:image]@content || #gd1 img@img'));
  }
  var genres = [];
  var gEls = doc.select('#taglist a');
  for (var i = 0; i < gEls.size() && genres.length < 20; i++) {
    var gt = String(gEls.get(i).text() || '').trim();
    var gh = C.fix(gEls.get(i).attr('href'));
    if (gt && gh) genres.push({ title: gt, input: gh, script: 'search.js' });
  }
  return Response.success({
    name: X.pick(doc, G.d_title || 'h1'),
    cover: cover,
    author: X.pick(doc, G.d_author),
    description: X.pick(doc, G.d_desc || 'meta[name=description]@content'),
    detail: '',
    ongoing: false,
    genres: genres,
    host: BASE_URL
  });
}
