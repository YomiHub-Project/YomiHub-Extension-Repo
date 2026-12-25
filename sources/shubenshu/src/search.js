load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var p = C.page(page);
  if (C.isUrl(key)) {
    var u = String(key).trim();
    if (/\/list_(\d+)(?:_\d+)?\/?$/i.test(u)) {
      if (p > 1) u = u.replace(/\/list_(\d+)(?:_\d+)?\/?$/i, '/list_$1_' + p + '/');
      var gDoc = C.html(C.fix(u), G.req);
      var gItems = X.items(gDoc, '');
      var gHasNext = gDoc.select("a[href*='_" + (p + 1) + "/']").size() > 0;
      return Response.success(gItems, C.next(gHasNext && gItems.length > 0, p));
    }
    return X.search(key, page);
  }
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  if (p > 1) return Response.success([], '');

  // www.shubenshu.com 301-redirects to www.haiboluo.com, which drops POST bodies in most HTTP clients.
  var searchBase = /shubenshu\.com/i.test(BASE_URL) ? 'https://www.haiboluo.com' : BASE_URL;
  var r = fetch(searchBase + '/e/search/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Referer': searchBase + '/'
    },
    body: 'show=title,ftitle,writer&keyboard=' + encodeURIComponent(q)
  });
  if (!r || !r.ok) {
    return Response.error('Tìm kiếm thất bại (HTTP ' + (r ? r.status : 0) + ')');
  }
  var doc = r.html();
  var heading = String(doc.select('#hotcontent h2, .rank h2').text() || '');
  var title = String(doc.select('title').text() || '');
  var items = X.items(doc, 's_');
  if (!items.length && !/高级搜索|搜索|有关的小说/.test(heading + ' ' + title)) {
    return Response.error('Trang tìm kiếm không trả kết quả hợp lệ (có thể bị giới hạn tần suất hoặc chuyển về trang chủ)');
  }
  for (var i = 0; i < items.length; i++) {
    if (items[i].cover && !/^https?:/i.test(items[i].cover)) {
      items[i].cover = C.fix(items[i].cover);
    }
  }
  return Response.success(items, '');
}
