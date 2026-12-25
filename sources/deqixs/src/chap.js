load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = String(url || '').trim();
  var baseChapter = u.replace(/_\d+(\.html)$/i, '$1').replace(/[?#].*$/, '');
  var mBase = /^(.*\/\d+)(\.html)$/i.exec(baseChapter);
  var prefix = mBase ? mBase[1] : '';

  var visited = {};
  var parts = [];
  var title = '';
  var cur = u;

  for (var guard = 0; guard < 12; guard++) {
    if (!cur || visited[cur]) break;
    visited[cur] = 1;
    var r = C.check(C.get(cur, G.req), cur);
    var body = r.text(G.req && G.req.charset) || '';
    var doc = Html.parse(body, cur);
    if (!title) title = X.pick(doc, G.c_title || 'h1 || h2');
    var el = doc.select(G.content || '#content, .con, .content').first();
    if (!el) {
      if (guard === 0) {
        return Response.error('Không tìm thấy nội dung chương — trang: "' + (X.pick(doc, 'title') || '?').slice(0, 60) + '"');
      }
      break;
    }
    var html = C.cleanContent(el);
    if (html) parts.push(html);

    var nx = doc.select(".prenext a:contains(下一页), a:contains(下一页)").first();
    if (!nx) break;
    var href = String(nx.attr('href') || '').trim();
    if (!href) break;
    var nu = C.fix(href);
    if (!nu || visited[nu]) break;
    // Follow ONLY sub-pages of the same chapter (e.g. /1/1_2.html), never next chapter
    if (prefix) {
      var escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp('^' + escaped + '_\\d+\\.html$', 'i').test(nu)) break;
    } else if (!/_\d+\.html$/i.test(nu)) {
      break;
    }
    cur = nu;
  }

  if (!parts.length) return Response.error('Nội dung chương trống');
  return Response.success(parts.join('\n'), title);
}
