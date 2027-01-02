load('config.js');
load('lib_common.js');
load('lib_public.js');

// 0.1.4: báo "cần đăng nhập" ngay ở bước này; lỗi ở track.js bị app thay bằng "không có luồng".
function execute(url) {
  var web = /#web$/.test(url);
  if (web) url = url.replace(/#web$/, '');
  if (/\.m3u8|\.mp4/i.test(url)) return Response.success([{ title: 'Server Anime47', data: url }]);
  var id = (/\/m(\d+)\.html/.exec(url) || /\/xem\/[^\/]*-(\d+)\//.exec(url) || [])[1], no = (/(?:#ep=|\/ep-)([0-9.]+)/.exec(url) || [])[1], info = {};
  // đã đăng nhập: luồng của chính trang. Trình phát nhúng (iframe) không phải luồng nên bỏ qua.
  var siteEp = (/\/ep-[0-9.]+-([0-9]+)/.exec(url) || [])[1];
  if (!siteEp && id && no) { var eps = siteEpisodes(id); for (var e = 0; e < eps.length; e++) if (eps[e].no === parseFloat(no)) siteEp = eps[e].id; }
  var own = siteStreams(siteEp, id, no);
  // chưa đăng nhập: phát cùng phim, cùng tập từ thư mục phim công khai
  if (id) { try { info = requestApiJson('/anime/info/' + id).data || {}; } catch (e) {} }
  // API đòi đăng nhập thì tên lấy từ đường dẫn: /phim/linh-vu-dai-luc/m9481.html
  var slug = (/\/phim\/([^\/]+)\/m\d+/.exec(url) || /\/xem\/([^\/]*)-\d+\//.exec(url) || [])[1] || '';
  // "–" trong tên thành "aeur", đuôi "-1" chỉ để phân biệt đường dẫn trùng
  var page = slug;
  slug = slug.replace(/-aeur-/g, '-').replace(/-1$/, '');
  var out = no ? PUB.servers([info.title, info.name, info.original_title, info.origin_name, info.other_name, slug.replace(/-/g, ' ')], parseFloat(no), { year: info.year, anime: true }) : [];
  // máy chủ công khai đứng sau: app không có cầu nối (Mangayomi) không đọc được đoạn phim có ảnh ở đầu
  // 0.1.8: trang xem của đúng tập (/xem/<tên>-<mã phim>/ep-<số>-<mã tập>) cho trình phát web; khách chưa đăng nhập không có mã tập
  if (web && id && slug && siteEp) out.push({ title: 'Anime47 (web)', data: 'yhweb:' + BASE_URL + '/xem/' + page + '-' + id + '/ep-' + no + '-' + siteEp });
  if (own.length) return Response.success(own.concat(out));
  // 0.1.7: kho công khai không trả lời cũng báo cách chắc chắn xem được là đăng nhập, không chỉ báo mất kết nối
  if (out.length) return PUB.reply(out);
  return Response.error('ĐĂNG NHẬP: Anime47 chỉ cho thành viên xem. Mở nguồn bằng WebView, đăng nhập tài khoản Anime47 rồi tải lại tập này.' + (PUB.down ? ' (Kho phim công khai ' + PUB.down + ' cũng không trả lời, có thể nhà mạng đang chặn.)' : ''));
}

function siteStreams(epId, id, no) {
  var d = null, out = [];
  if (!epId) return out;
  try { d = requestApiJson('/anime/watch/episode/' + epId); } catch (e) { return out; }
  d = (d && (d.data || d.episode)) || d || {};
  var st = d.streams || (d.episode && d.episode.streams) || [];
  for (var i = 0; i < st.length; i++) {
    var u = String(st[i].url || '');
    if (st[i].player_type === 'iframe' || !/^https:/.test(u) || !/\.m3u8|\.mp4|\/file\/[0-9a-f]{16,}/i.test(u)) continue;
    var subs = [], ss = st[i].subtitles || [];
    for (var n = 0; n < ss.length; n++) if (ss[n].file) subs.push({ data: ss[n].file, label: ss[n].label || 'Phụ đề' });
    out.push({ title: 'Anime47 ' + (st[i].server_name || (i + 1)), data: 'a47:' + JSON.stringify({ u: u, s: subs }) });
  }
  return out;
}
