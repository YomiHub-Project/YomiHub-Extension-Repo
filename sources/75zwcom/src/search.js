load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('site.js');
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  try {
    return X.search(key, page);
  } catch (e) {
    var msg = String(e && e.message ? e.message : e);
    if (/CLOUDFLARE:|CAPTCHA:|ĐĂNG NHẬP:/i.test(msg)) return Response.error(msg);
    if (/HTTP\s*403/i.test(msg)) {
      return Response.error('CAPTCHA: trang ' + BASE_URL + ' yêu cầu xác minh kéo thanh trượt (滑动验证) khi tìm kiếm. Mở nguồn bằng WebView trong ứng dụng.');
    }
    throw e;
  }
}
