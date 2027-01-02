load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var doc = C.html(url, G.req);
  var name = X.pick(doc, G.d_title || 'h1');
  if (name) {
    name = String(name)
      .replace(/\s*\[Tới Chương[^\]]*\]\s*-\s*Goc\s*Truyen\s*Tranh\s*$/i, '')
      .replace(/\s*-\s*Goc\s*Truyen\s*Tranh\s*$/i, '')
      .replace(/\s*\[Tới Chương[^\]]*\]\s*$/i, '')
      .trim() || name;
  }
  var author = '';
  var status = '';
  var rows = doc.select('.information-section .row');
  for (var i = 0; i < rows.size(); i++) {
    var t = String(rows.get(i).text() || '').replace(/\s+/g, ' ').trim();
    var am = /^Tác\s*giả\s*:\s*(.+)$/i.exec(t);
    if (am && am[1] && !author) author = am[1].trim();
    var sm = /^(?:Trạng\s*thái|Tình\s*trạng)\s*:\s*(.+)$/i.exec(t);
    if (sm && sm[1] && !status) status = sm[1].trim();
  }
  return Response.success({
    name: name,
    cover: C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content')),
    author: author,
    description: X.pick(doc, G.d_desc || 'meta[name=description]@content'),
    detail: status ? 'Tình trạng: ' + status : '',
    ongoing: C.ongoing(status),
    genres: [],
    host: BASE_URL
  });
}
