load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var u = toBookInfoUrl(url);
  var doc = C.html(u, G.req);
  var name = String(X.pick(doc, G.d_title) || '').trim();
  var cover = normZqyUrl(X.pick(doc, G.d_cover));
  var author = String(X.pick(doc, G.d_author) || '').replace(/^上传者[:：]\s*/, '').trim();
  var desc = String(X.pick(doc, G.d_desc) || '').trim();
  var infoLis = doc.select('.zuopinxinxi li');
  var status = '';
  var genres = [];
  for (var i = 0; i < infoLis.size(); i++) {
    var t = String(infoLis.get(i).text() || '').trim();
    if (/授权状态|作品分类|连载|完本/.test(t)) status += (status ? ' · ' : '') + t;
    var gm = /作品分类[:：]\s*(.+)$/.exec(t);
    if (gm && gm[1].trim()) {
      genres.push({ title: gm[1].trim(), input: '/modules/article/articlelist.php?fullflag=0[&page={p}]', script: 'browse.js' });
    }
  }
  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    detail: status,
    ongoing: !/完本|完结/.test(status),
    genres: genres,
    host: BASE_URL
  });
}
