load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var page = RP_NET && rnSlug(url) ? rnMovie(rnSlug(url)) : rpMovie(url), res = X.detail(page);
  // Lưu link mới để nút Webview và Chia sẻ mở đúng trang phim.
  if (page !== url) { try { res.data.link = page; } catch (e) { } }
  return res;
}
