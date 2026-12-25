load('config.js');
function execute(key, page) {
  return Response.error('API: ' + BASE_URL + ' (Vue SPA) không hỗ trợ tìm kiếm công khai — API /webapi/novel/* mã hoá AES và bảo vệ bởi Alibaba NoCaptcha (hiện kết nối hết giờ từ mạng này).');
}
