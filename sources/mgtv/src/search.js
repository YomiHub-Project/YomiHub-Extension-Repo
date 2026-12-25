load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var r = null;
  // lỗi mạng (HTTP 0, 5xx, quá giờ) giữ nguyên thông báo gốc
  try { r = X.search(key, page); } catch (e) { if (!/HTTP 40[134]/.test(String(e && e.message || e))) throw e; }
  return orWhy(r);
}
