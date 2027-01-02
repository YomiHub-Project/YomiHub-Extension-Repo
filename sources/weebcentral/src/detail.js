load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var doc = C.html(url, G.req);
  var authors = doc.select(G.d_author).map(function (a) { return String(a.text() || '').trim(); });
  var status = X.pick(doc, 'li:has(strong:contains(Status)) a');
  var genres = doc.select(G.d_genres).map(function (a) { return { title: a.text(), input: C.fix(a.attr('href')), script: 'search.js' }; });
  return Response.success({
    name: X.pick(doc, G.d_title), cover: C.fix(X.pick(doc, G.d_cover)),
    author: authors.join(', '), description: X.pick(doc, G.d_desc),
    detail: status ? 'Tình trạng: ' + status : '', ongoing: !/^complete(d)?$/i.test(status),
    genres: genres, host: BASE_URL
  });
}
