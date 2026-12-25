load('config.js');
load('lib_common.js');
load('lib_generic.js');

// Trang bị chặn thì các tab chính lấy danh sách tương ứng từ JSON công khai để nguồn vẫn dùng được.
var API_LIST = { '/': 'phim-moi', '/danh-sach/list-dang-chieu/': 'phim-moi', '/anime-bo/': 'phim-bo', '/danh-sach/list-tron-bo/': 'phim-bo', '/anime-le/': 'phim-le' };
function execute(input, page) {
  var p = C.page(page), path = String(input || '/');
  if (path.charAt(0) !== '/' || path.indexOf('[') >= 0) path = '/'; // tab lưu từ bản trước
  try {
    if (path === '/' && p > 1) throw new Error('trang chủ chỉ có một trang'); // chỉ tới đây khi trang 1 lấy từ JSON
    var doc = siteDoc(path + (p > 1 ? 'trang-' + p + '.html' : ''));
    var items = siteItems(doc);
    if (items.length) return Response.success(items, C.next(doc.select('a[href*="trang-' + (p + 1) + '.html"]').size() > 0, p));
  } catch (e) { if (!API_LIST[path]) throw e; }
  if (!API_LIST[path]) return Response.success([]);
  var mv = apiData('catalog/' + API_LIST[path] + '?page=' + p).movies;
  return Response.success((mv.data || []).filter(function (m) { return m && m.slug; }).map(movieItem), C.next(mv.current_page < mv.last_page, p));
}
