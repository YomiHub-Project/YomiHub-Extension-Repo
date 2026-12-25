load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  return Response.error('API: máy chủ ' + BASE_URL + ' yêu cầu app id/token (errcode 202: Empty app id), không tìm kiếm công khai được.');
}
