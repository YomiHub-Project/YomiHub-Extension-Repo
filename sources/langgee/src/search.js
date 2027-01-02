load('config.js');
load('lib_common.js');
load('lib_generic.js');
lgInstallGuard();
function execute(key, page) {
 try {
  return X.search(key, page);
 } catch (e) {
  var msg = String(e && e.message ? e.message : e);
  if (/HTTP 404/.test(msg)) {
   var root = C.get(BASE_URL + "/", G.req);
   var rootBody = "";
   try { rootBody = root ? (root.text() || "") : ""; } catch (e2) {}
   if (root && lgIsLoginBody(rootBody, root.url || BASE_URL)) {
    return Response.error("ĐĂNG NHẬP: Trang " + BASE_URL + " đã chuyển thành trang đăng nhập (\"大灰狼认证中心\"), đường dẫn tìm kiếm không còn hoạt động (HTTP 404). Mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.");
   }
  }
  return Response.error(msg);
 }
}
