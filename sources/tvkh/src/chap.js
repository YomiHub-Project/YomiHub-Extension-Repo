load('config.js');
load('lib_common.js');
load('lib_madara.js');
function execute(url) {
  var doc = C.html(url);
  var content = doc.select('.reading-content').text();
  if (/you need to be subscriber to read this chapter/i.test(content)) {
    return Response.error('ĐĂNG NHẬP: chương này chỉ dành cho thành viên đã đăng ký. Mở chương bằng WebView trong ứng dụng, đăng nhập tài khoản của bạn rồi tải lại.');
  }
  return M.pages(url);
}
