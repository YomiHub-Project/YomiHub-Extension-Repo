load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var r = null;
  // lỗi mạng (HTTP 0, 5xx, quá giờ) giữ nguyên thông báo gốc
  try { r = X.browse(input, page); } catch (e) { if (!/HTTP 40[13]/.test(String(e && e.message || e))) throw e; }
  return orWhy(r);
}
