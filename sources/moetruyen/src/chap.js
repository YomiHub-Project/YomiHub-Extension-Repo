load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.pages(url);
  if (res && res.code === 0 && res.data && res.data.length) return res;
  var r = C.check(C.get(C.fix(url), G.req), C.fix(url));
  var body = r.text() || '';
  if (/data-imgx-protected-canvas|\/page-access/i.test(body)) {
    throw new Error('CLOUDFLARE: MoeTruyen bảo vệ ảnh chương bằng canvas mã hoá (page-access). Mở chương bằng WebView trong ứng dụng để xem.');
  }
  return res;
}
