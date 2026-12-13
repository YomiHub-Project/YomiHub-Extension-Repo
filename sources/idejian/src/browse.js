load('config.js');
load('lib_common.js');
load('lib_generic.js');
function checkBot() {
  var r = C.get(BASE_URL + '/', G.req);
  var t = (r && r.text() || '');
  if ((r && r.status === 202) || /probe\.js|Tencent|Chaos/i.test(t)) {
    throw new Error('CLOUDFLARE: trang ' + BASE_URL + ' bật kiểm tra chống bot (HTTP 202). Mở nguồn bằng WebView trong ứng dụng.');
  }
}
function execute(input, page) { checkBot(); return X.browse(input, page); }
