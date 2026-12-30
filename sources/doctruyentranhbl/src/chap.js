load('config.js');
load('lib_common.js');
load('lib_madara.js');
function execute(url) {
  try {
    var res = M.pages(url);
    if (res && res.error && /đăng nhập/i.test(String(res.error)) && !/^ĐĂNG NHẬP:/i.test(String(res.error))) {
      return Response.error('ĐĂNG NHẬP: ' + String(res.error));
    }
    return res;
  } catch (e) {
    var msg = String((e && e.message) || e);
    if (/đăng nhập/i.test(msg) && !/^ĐĂNG NHẬP:/i.test(msg)) {
      throw new Error('ĐĂNG NHẬP: ' + msg);
    }
    throw e;
  }
}
