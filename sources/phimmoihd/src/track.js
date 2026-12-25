load('config.js');
load('lib_common.js');
load('lib_generic.js');

// Trình phát v*.streamvsmov.com/video/<mã>: playlist công khai ở /stream/<mã>/master.m3u8, không khoá. Các đoạn là MPEG-TS
// đội tên ".png" → http2: true để cầu nối của app xử lý (như sources/nguonc).
function execute(data) {
  var m = /^(https?:\/\/[^\/]+)\/video\/([\w-]+)/.exec(data);
  if (!m) return X.track(data);
  return Response.success({ type: 'native', data: m[1] + '/stream/' + m[2] + '/master.m3u8', mimeType: 'application/x-mpegURL', http2: true, headers: { 'Referer': m[1] + '/', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' } });
}
