load('config.js');
load('lib_common.js');
load('lib_generic.js');

// input "api:<danh mục>" = JSON của trang (phim-moi, phim-bo, phim-le); "/duong-dan" = trang danh sách (thể loại, năm, đang chiếu).
function execute(input, page) {
  var p = C.page(page), items = [], i;
  var path = String(input || '');
  // tab lưu từ bản trước (animehay.ac)
  if (!path || /\/(hoat-hinh-3d|anime-bo)\//.test(path)) path = 'api:phim-bo';
  if (/\/anime-le\//.test(path)) path = 'api:phim-le';

  if (path.indexOf('api:') === 0) {
    var mv = apiData('catalog/' + path.slice(4) + '?page=' + p).movies;
    for (i = 0; i < mv.data.length; i++) if (mv.data[i].slug) items.push(movieItem(mv.data[i]));
    return Response.success(items, C.next(mv.current_page < mv.last_page, p));
  }

  // Phân trang của trang: /the-loai/<slug>/2. Thẻ phim của lưới có thuộc tính title; cột "xem nhiều" thì không.
  path = path.replace(/^https?:\/\/[^\/]+/i, '').replace(/\/+$/, '');
  var doc = C.html(BASE_URL + path + (p > 1 ? '/' + p : ''));
  var els = doc.select('a[title][href*="/phim/"]');
  for (i = 0; i < els.size(); i++) {
    var a = els.get(i), img = a.select('img').first();
    var name = String(a.attr('title') || '').trim(), link = a.attr('href');
    if (name && link) items.push({ name: name, link: C.fix(link), cover: img ? C.fix(img.attr('src') || '') : '', description: '', host: BASE_URL });
  }
  return Response.success(items, C.next(doc.select('a[href="' + path + '/' + (p + 1) + '"]').size() > 0, p));
}
