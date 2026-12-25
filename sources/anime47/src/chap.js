load('config.js');
load('lib_common.js');
load('lib_public.js');

// 0.1.4: báo "cần đăng nhập" ngay ở bước này; lỗi ở track.js bị app thay bằng "không có luồng".
function execute(url) {
  if (/\.m3u8|\.mp4/i.test(url)) return Response.success([{ title: 'Server Anime47', data: url }]);
  var m = /\/xem\/[^\/]*-[0-9]+\/ep-[0-9.]+-([0-9]+)/.exec(url), d = null;
  if (m) { try { d = requestApiJson('/anime/watch/episode/' + m[1]).data; } catch (e) {} }
  if (d && (d.stream_url || d.url || d.link)) return Response.success([{ title: 'Server Anime47', data: url }]);
  // chưa đăng nhập: phát cùng phim, cùng tập từ thư mục phim công khai
  var id = (/\/m(\d+)\.html/.exec(url) || /\/xem\/[^\/]*-(\d+)\//.exec(url) || [])[1], no = (/(?:#ep=|\/ep-)([0-9.]+)/.exec(url) || [])[1], info = {};
  if (id) { try { info = requestApiJson('/anime/info/' + id).data || {}; } catch (e) {} }
  // API đòi đăng nhập thì tên lấy từ đường dẫn: /phim/linh-vu-dai-luc/m9481.html
  var slug = (/\/phim\/([^\/]+)\/m\d+/.exec(url) || /\/xem\/([^\/]*)-\d+\//.exec(url) || [])[1] || '';
  // "–" trong tên thành "aeur", đuôi "-1" chỉ để phân biệt đường dẫn trùng
  slug = slug.replace(/-aeur-/g, '-').replace(/-1$/, '');
  var out = no ? PUB.servers([info.title, info.name, info.original_title, info.origin_name, info.other_name, slug.replace(/-/g, ' ')], parseFloat(no), { year: info.year, anime: true }) : [];
  if (out.length || PUB.down) return PUB.reply(out);
  return Response.error('ĐĂNG NHẬP: Anime47 chỉ cho thành viên xem. Mở nguồn bằng WebView, đăng nhập tài khoản Anime47 rồi tải lại tập này.');
}
