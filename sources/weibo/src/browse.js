load('config.js');
load('lib_common.js');
load('lib_generic.js');
function checkVisitor() {
  var r = C.get(BASE_URL + '/', G.req);
  var t = (r && r.text() || '');
  if ((r && /visitor\.passport\.weibo/i.test(r.url || '')) || /Sina Visitor System/i.test(t)) {
    throw new Error('ĐĂNG NHẬP: trang ' + BASE_URL + ' yêu cầu xác minh khách truy cập / đăng nhập Sina Weibo. Mở nguồn bằng WebView trong ứng dụng.');
  }
}
function execute(input, page) { checkVisitor(); return X.browse(input, page); }
