load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  return Response.error('API: máy chủ ' + BASE_URL + ' yêu cầu app id/token (errcode 202: Empty app id), không đọc công khai được.');
}
