load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var r = C.get(BASE_URL + '/', G.req);
  var t = (r && r.text() || '');
  if ((r && /\/WAF\/VERIFY\/CAPTCHA/i.test(r.url || '')) || /Verify Yourself|WAF\/VERIFY\/CAPTCHA/i.test(t)) {
    throw new Error('CLOUDFLARE: trang ' + BASE_URL + ' yêu cầu xác minh CAPTCHA. Mở nguồn bằng WebView trong ứng dụng, hoàn tất xác minh rồi tải lại.');
  }
  return X.search(key, page);
}
