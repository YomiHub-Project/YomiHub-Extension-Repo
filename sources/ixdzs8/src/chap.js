load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.text(url);
  if (r && r.code === 0 && r.data) return r;
  var msg = String((r && (r.data || r.message || r.error)) || '');
  if (/Loading\.\.\.|webdriver|cookie/i.test(msg)) {
    return Response.error('CHALLENGE: trang chương ' + BASE_URL + ' yêu cầu chạy JavaScript kiểm tra trình duyệt ("Loading..."). Đọc chương bằng WebView trong ứng dụng.');
  }
  return r;
}
