var BASE_URL = "https://fiml4k.fun";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.8 (02/01/2027): trang dựng bằng JavaScript, dữ liệu là JSON công khai: /api/home (danh sách, tìm, lọc; 24 phim mỗi trang),
// /api/genres, /api/watch/<slug> (phim, tập, máy chủ). Không cần đăng nhập. Không lấy mục 18+ và truyền hình của trang.
var G = {};
var TABS = [
  ["Mới cập nhật", "sort="], ["Xem nhiều nhất", "sort=views"], ["Phim lẻ", "type=movie"], ["Phim bộ", "type=tv"],
  ["Thuyết minh / Lồng tiếng", "track=tm"], ["Điểm cao", "sort=score"]
];
function f4Api(path) {
  var res = fetch(BASE_URL + '/api/' + path, { headers: { 'Accept': 'application/json', 'Accept-Language': 'vi', 'Referer': BASE_URL + '/' } });
  if (!res || !res.ok) throw new Error(res && res.status === 404 ? 'Film4K: không còn phim này trên trang.' : 'KẾT NỐI: Film4K trả HTTP ' + (res ? res.status : 0));
  return JSON.parse(res.text());
}
// { vi, en } → tiếng Việt, không có thì tiếng Anh
function f4Text(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v.vi || v.en || '' : v || ''; }
function f4Slug(url) { var m = /\/(?:movie|watch)\/([^\/?#]+)/.exec(String(url || '')); return m ? m[1] : ''; }
function f4Voice(m) { return m.viDub ? 'Thuyết minh' : m.viSubs ? 'Vietsub' : ''; }
function f4List(query, page) {
  var p = C.page(page), j = f4Api('home?' + query + '&page=' + p), list = j.list || [], out = [];
  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    if (!m || !m.slug) continue;
    out.push({
      name: f4Text(m.title), link: BASE_URL + '/movie/' + m.slug, cover: f4Text(m.poster) || m.backdrop || '',
      description: [m.year, f4Text(m.country), m.maxRes, f4Voice(m), m.mediaType === 'tv' && m.epCount ? 'Tập ' + m.epCount + (m.epTotal ? '/' + m.epTotal : '') : ''].filter(function (x) { return x; }).join(' • '),
      host: BASE_URL
    });
  }
  return Response.success(out, C.next(list.length > 0 && p * 24 < (j.total || 0), p));
}
