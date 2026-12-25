load('config.js');
load('lib_common.js');
load('lib_public.js');

function execute(url) {
  var open = PUB.track(url);
  if (open) return open;
  // Luồng của trang: mỗi đoạn có một ảnh PNG nhỏ ở đầu, cầu nối của app (http2) cắt bỏ phần ảnh đó.
  if (/^a47:/.test(url)) {
    var o = JSON.parse(url.slice(4));
    return Response.success({ type: 'native', data: o.u, http2: true, mimeType: /\.mp4/i.test(o.u) ? 'video/mp4' : 'application/x-mpegURL',
      headers: { Referer: BASE_URL + '/', Origin: BASE_URL }, subtitles: o.s });
  }
  if (/\.m3u8|\.mp4/i.test(url)) return Response.success({ type: 'native', data: url, headers: { Referer: BASE_URL + '/' } });
  return Response.error('ĐĂNG NHẬP: Anime47 chỉ cho thành viên xem. Mở nguồn bằng WebView, đăng nhập tài khoản Anime47 rồi tải lại tập này.');
}
