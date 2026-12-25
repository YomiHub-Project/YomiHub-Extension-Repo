load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Tìm kiếm của WikiDich (/tim-kiem?q=) chỉ mở cho tài khoản đã đăng nhập. Chưa đăng nhập (trang trả "Đăng nhập để xem nội dung")
// thì lọc theo tên (bỏ dấu tiếng Việt an toàn ES5) trong các trang công khai để vẫn tìm được truyện đang nổi.
var VI_MAP = {
  'à':'a','á':'a','ạ':'a','ả':'a','ã':'a','â':'a','ầ':'a','ấ':'a','ậ':'a','ẩ':'a','ẫ':'a','ă':'a','ằ':'a','ắ':'a','ặ':'a','ẳ':'a','ẵ':'a',
  'è':'e','é':'e','ẹ':'e','ẻ':'e','ẽ':'e','ê':'e','ề':'e','ế':'e','ệ':'e','ể':'e','ễ':'e',
  'ì':'i','í':'i','ị':'i','ỉ':'i','ĩ':'i',
  'ò':'o','ó':'o','ọ':'o','ỏ':'o','õ':'o','ô':'o','ồ':'o','ố':'o','ộ':'o','ổ':'o','ỗ':'o','ơ':'o','ờ':'o','ớ':'o','ợ':'o','ở':'o','ỡ':'o',
  'ù':'u','ú':'u','ụ':'u','ủ':'u','ũ':'u','ư':'u','ừ':'u','ứ':'u','ự':'u','ử':'u','ữ':'u',
  'ỳ':'y','ý':'y','ỵ':'y','ỷ':'y','ỹ':'y','đ':'d'
};
function norm(s) {
  var t = String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  var out = '';
  for (var i = 0; i < t.length; i++) {
    var ch = t.charAt(i);
    out += VI_MAP[ch] || ch;
  }
  return out;
}
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var n = C.page(page);
  try {
    var doc = C.html(BASE_URL + '/tim-kiem?q=' + C.enc(key) + '&qs=1' + (n > 1 ? '&start=' + ((n - 1) * 20) : ''));
    var items = X.items(doc, 's_');
    if (items.length) return Response.success(items, C.next(items.length >= 20, page));
  } catch (e) {}
  if (n > 1) return Response.success([], '');
  var k = norm(key), out = [], seen = {}, pages = ['/', '/truyen-nam', '/bang-xep-hang'];
  for (var i = 0; i < pages.length; i++) {
    var d; try { d = C.html(BASE_URL + pages[i]); } catch (e) { continue; }
    var l = X.items(d, '');
    for (var j = 0; j < l.length; j++) {
      var lnk = l[j].link;
      if (!seen[lnk] && norm(l[j].name).indexOf(k) >= 0) {
        seen[lnk] = 1;
        out.push(l[j]);
      }
    }
  }
  return Response.success(out, '');
}
