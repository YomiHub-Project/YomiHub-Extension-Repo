load('config.js');
load('lib_common.js');
load('lib_generic.js');

function apiList(cat, p) {
  var mv = apiData('catalog/' + cat + '?page=' + p).movies;
  return Response.success((mv.data || []).filter(function (m) { return m && m.slug; }).map(movieItem), C.next(mv.current_page < mv.last_page, p));
}
function execute(input, page) {
  var p = C.page(page), path = String(input || '/');
  if (/^api:[a-z-]+$/.test(String(input))) return apiList(String(input).slice(4), p);
  if (path.charAt(0) !== '/' || path.indexOf('[') >= 0) return apiList('phim-moi', p); // tab lưu từ bản trước
  var doc = siteDoc(path + (p > 1 ? 'trang-' + p + '.html' : '')), items = siteItems(doc);
  return Response.success(items, C.next(items.length > 0 && doc.select('a[href*="trang-' + (p + 1) + '.html"]').size() > 0, p));
}
