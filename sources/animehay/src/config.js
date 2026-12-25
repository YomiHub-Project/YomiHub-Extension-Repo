var BASE_URL = "https://animevsub.fm";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.4 (25/12/2026): AnimeHay chạy trên animevsub.fm (animehay.fm, animevsub.co.uk chuyển hướng về đây), dữ liệu JSON ở
// anime-api.clubc.org. animehay.ac (bản WordPress) không mở được từ mạng đang thử; link cũ của nó được dò sang phim cùng tên.
var API_URL = "https://anime-api.clubc.org";
var TABS = [["Mới cập nhật", "api:phim-moi"], ["Đang chiếu", "/dang-chieu"], ["Anime bộ", "api:phim-bo"], ["Anime lẻ", "api:phim-le"], ["Top 10 hoạt hình 3D", "/top-10"]];

function apiData(path) {
  var res = fetch(API_URL + '/api/v1/' + path, { headers: { 'Accept': 'application/json' } });
  if (!res || !res.ok) throw new Error('AnimeHay: máy chủ dữ liệu trả HTTP ' + (res ? res.status : 0));
  return JSON.parse(res.text()).data || {};
}
function movieItem(m) {
  var cover = m.poster_url || m.thumb_url || '';
  if (cover && cover.indexOf('http') !== 0) cover = API_URL + cover;
  return { name: m.name, link: BASE_URL + '/phim/' + m.slug, cover: cover, description: [m.origin_name, m.episode_current].filter(function (x) { return x; }).join(' • '), host: BASE_URL };
}
// Máy chủ tìm coi "d" khác "đ": "dao hai tac" → 0 kết quả, "đao hai tac" → đúng phim. Gõ không dấu thì thử lại với đ đầu từ.
function apiSearch(q, p) {
  var mv = apiData('search?q=' + encodeURIComponent(q) + '&page=' + p).movies || {};
  if (!(mv.data || []).length && /(^|\s)d/i.test(q)) mv = apiData('search?q=' + encodeURIComponent(q.replace(/(^|\s)d/gi, '$1đ')) + '&page=' + p).movies || {};
  return { list: mv.data || [], more: mv.current_page < mv.last_page };
}
function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
// Phim theo link: link mới có sẵn slug của API; link animehay.ac cũ thì tìm phim cùng tên. Không thấy → null.
function apiMovie(url) {
  var m = /\/phim\/([^\/?#]+-\d{6,})/.exec(url), slug = m ? m[1] : '';
  if (!slug) {
    var old = String(url).replace(/^https?:\/\/[^\/]+/i, '').split(/[?#]/)[0].split('/').filter(function (x) { return x; }).pop() || '';
    old = old.replace(/-tap-[\w-]+$/i, '').replace(/\.html$/i, '');
    if (!old) return null;
    // tên có "(Phần 5)" không khớp câu hỏi "… phan 5" → hỏi phần tên trước số phần, rồi so đúng cả tên
    var list = apiSearch(old.replace(/-(phan|season|mua)-\d+$/, '').replace(/-/g, ' '), 1).list;
    for (var i = 0; i < list.length && !slug; i++) if (slugify(list[i].name) === old || slugify(list[i].origin_name) === old) slug = list[i].slug;
    if (!slug) return null;
  }
  return apiData('movie/' + slug).movie || null;
}
var NOT_FOUND = 'AnimeHay: không tìm thấy phim này trên animevsub.fm (link lưu từ animehay.ac cũ). Hãy tìm lại theo tên.';
var G = {};
