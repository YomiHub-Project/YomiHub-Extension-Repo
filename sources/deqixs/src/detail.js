load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var doc = C.html(url, G.req);
  var rawTitle = X.pick(doc, G.d_title || 'h1 a || h1');
  var name = String(rawTitle || '').replace(/最新章节\s*$/, '').trim();
  if (!name) return Response.error('Không tìm thấy thông tin truyện');
  var author = String(X.pick(doc, G.d_author) || '').replace(/^作者[：:]\s*/, '').trim();
  var status = '';
  var genres = [];
  var spans = doc.select('.itemtxt p span');
  for (var i = 0; i < spans.size(); i++) {
    var txt = String(spans.get(i).text() || '').trim();
    if (!txt) continue;
    if (/连载|完结|完本/.test(txt) && !status) status = txt;
  }
  var desc = X.pick(doc, G.d_desc || 'meta[name=description]@content');
  var cover = C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content'));
  var details = [];
  if (author) details.push('Tác giả: ' + author);
  if (status) details.push('Tình trạng: ' + status);
  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    detail: details.join('<br>'),
    ongoing: C.ongoing(status),
    genres: genres,
    host: BASE_URL
  });
}
