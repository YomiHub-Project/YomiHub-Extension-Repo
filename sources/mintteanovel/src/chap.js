load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var u = X.url(url);
  var r = C.check(C.get(u, G.req), u);
  var doc = r.html();
  var lock = doc.select('.lock-card').first();
  if (lock) {
    return Response.error('ĐĂNG NHẬP: Chương này bị khoá trên mintteanovel.com. Vui lòng mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
  }
  return X.text(url);
}
