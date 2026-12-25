load('config.js');
load('lib_common.js');

// 0.1.4: báo "cần đăng nhập" ngay ở bước này; lỗi ở track.js bị app thay bằng "không có luồng".
function execute(url) {
  if (/\.m3u8|\.mp4/i.test(url)) return Response.success([{ title: 'Server Anime47', data: url }]);
  var m = /\/xem\/[^\/]*-[0-9]+\/ep-[0-9.]+-([0-9]+)/.exec(url), d = null;
  if (m) { try { d = requestApiJson('/anime/watch/episode/' + m[1]).data; } catch (e) {} }
  if (d && (d.stream_url || d.url || d.link)) return Response.success([{ title: 'Server Anime47', data: url }]);
  return Response.error('ĐĂNG NHẬP: Anime47 chỉ cho thành viên xem. Mở nguồn bằng WebView, đăng nhập tài khoản Anime47 rồi tải lại tập này.');
}
