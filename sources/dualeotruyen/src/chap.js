load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = C.fix(url);
  var r = C.check(C.get(u, G.req), u);
  var body = r.text() || '';
  var doc = Html.parse(body, u);
  var imgs = doc.select(G.pages || '.content-chapter img, .reading-content img, .chapter-content img');
  var out = [];
  for (var i = 0; i < imgs.size(); i++) {
    var s = C.img(imgs.get(i));
    if (s && (!C.isAdBannerImg || !C.isAdBannerImg(s)) && out.indexOf(s) < 0) out.push(s);
  }
  if (out.length) return Response.success(out);
  if (/class=["'][^"']*\bauth-protected\b|Nội dung này yêu cầu đăng nhập|Bạn cần đăng nhập để đọc|Vui lòng đăng nhập để xem chapter/i.test(body)) {
    return Response.error('ĐĂNG NHẬP: Trang Dưa Leo Truyện yêu cầu đăng nhập để đọc chương. Mở chương bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
  }
  return Response.error('Không tìm thấy ảnh chương (có thể cần đăng nhập hoặc trang đã đổi cấu trúc). Mở chương bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
}
