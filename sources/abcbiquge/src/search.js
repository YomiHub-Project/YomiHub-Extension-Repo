load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var n = C.page(page);
  if (C.isUrl(key)) {
    var u = String(key).trim();
    if (/\/sort-\d+-\d+\/?$/i.test(u)) {
      if (n > 1) u = u.replace(/(-\d+)(\/?)$/, '-' + n + '$2');
      return X.listPage(u, 1, '');
    }
    return X.search(u, page);
  }
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var url = BASE_URL + '/modules/article/waps.php?keyword=' + encodeURIComponent(q) + (n > 1 ? '&pn=' + n : '');
  var r = C.check(C.get(url, G.req), url);
  var doc = r.html(G.req && G.req.charset);
  var title = String(doc.select('title').text() || '');
  if (/504|Bad GateWay/i.test(title)) {
    return Response.error('Máy chủ tìm kiếm abcbiquge tạm thời lỗi (504 Bad Gateway)');
  }
  var items = X.items(doc, 's_');
  var hasNext = doc.select("div.page a:contains(下页), div.page a:contains(下一页)").size() > 0;
  return Response.success(items, C.next(hasNext && items.length > 0, n));
}
