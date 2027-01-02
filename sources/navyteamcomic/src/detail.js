load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var doc = C.html(url, G.req);
  var genres = [];
  if (G.d_genres) {
    var gEls = doc.select(G.d_genres);
    for (var i = 0; i < gEls.size(); i++) {
      var ge = gEls.get(i);
      genres.push({ title: ge.text(), input: C.fix(ge.attr('href')), script: 'search.js' });
    }
  }
  var author = '';
  var status = '';
  var rows = doc.select('.info-row');
  for (var j = 0; j < rows.size(); j++) {
    var row = rows.get(j);
    var lbl = String(row.select('.info-label').text() || '').trim();
    var val = String(row.select('.info-value').text() || '').replace(/\s+/g, ' ').trim();
    if (!val) continue;
    if (/tác\s*giả/i.test(lbl) && !author) author = val;
    if (/tình\s*trạng|trạng\s*thái/i.test(lbl) && !status) status = val;
  }
  return Response.success({
    name: X.pick(doc, G.d_title || 'h1'),
    cover: C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content')),
    author: author,
    description: X.pick(doc, G.d_desc || 'meta[name=description]@content'),
    detail: status ? 'Tình trạng: ' + status : '',
    ongoing: C.ongoing(status),
    genres: genres,
    host: BASE_URL
  });
}
