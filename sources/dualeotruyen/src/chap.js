load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = C.fix(url);
  var r = C.check(C.get(u, G.req), u);
  var body = r.text() || '';
  if (/auth-protected|Bạn cần đăng nhập để đọc/i.test(body)) {
    throw new Error('ĐĂNG NHẬP: Trang Dưa Leo Truyện yêu cầu đăng nhập để đọc chương. Mở chương bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
  }
  var doc = Html.parse(body, u);
  var imgs = doc.select(G.pages || '.content-chapter img, .reading-content img, .chapter-content img');
  var out = [];
  for (var i = 0; i < imgs.size(); i++) {
    var s = C.img(imgs.get(i));
    if (s && (!C.isAdBannerImg || !C.isAdBannerImg(s)) && out.indexOf(s) < 0) out.push(s);
  }
  if (out.length) return Response.success(out);
  return X.pages(url);
}
