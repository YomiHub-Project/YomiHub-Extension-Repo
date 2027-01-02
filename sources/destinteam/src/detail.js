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
  var author = X.pick(doc, G.d_author);
  if (!author) {
    var info = doc.select('.manga-info-details').first();
    if (info) {
      var html = String(info.html() || '');
      var m = /(?:Tác\s*giả|Họa\s*sĩ(?:\s*minh\s*họa)?|Hoạ\s*sĩ(?:\s*minh\s*hoạ)?)\s*:\s*([^<\n]+|<[^>]+>[^<]+<\/[^>]+>)/i.exec(html);
      if (m && m[1]) {
        author = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }
  }
  var status = X.pick(doc, G.d_status);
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
