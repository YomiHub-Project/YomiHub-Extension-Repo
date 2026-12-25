var BASE_URL = "https://animevietsub.zone";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && String(DOMAIN_CUSTOM).trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN && String(DOMAIN).trim()) {
    BASE_URL = String(DOMAIN).trim().replace(/\/+$/, "");
  }
} catch (e) {}
// 0.1.4 (25/12/2026): trang của AVSub là animevietsub.zone (animevsub.* thuộc AnimeHay). Hai nguồn dữ liệu:
//  1. Trang animevietsub: link /phim/<tên>-a<số>/ — danh sách, thể loại, tìm kiếm, đủ tập. Trang chỉ nhận trình duyệt, nơi khác
//     có thể bị 403; khi đó báo CLOUDFLARE để người dùng mở WebView, không vượt.
//  2. JSON công khai anime-api.clubc.org: link /phim/<tên>-<số dài> (thư viện của các bản trước) và luồng .m3u8 để phát.
var API_URL = "https://anime-api.clubc.org";
var G = {};
// "api:" = phim có luồng phát trong app; "Trang: …" = mục đọc thẳng từ animevietsub, có phim chỉ xem được bằng WebView.
var TABS = [["Mới cập nhật", "api:phim-moi"], ["Phim bộ", "api:phim-bo"], ["Phim lẻ", "api:phim-le"], ["Trang: Mới cập nhật", "/"], ["Trang: Đang chiếu", "/danh-sach/list-dang-chieu/"], ["Trang: Anime bộ", "/anime-bo/"], ["Trang: Anime lẻ", "/anime-le/"], ["Trang: Trọn bộ", "/danh-sach/list-tron-bo/"], ["Trang: Hoạt hình Trung Quốc", "/hoat-hinh-trung-quoc/"], ["Trang: Sắp chiếu", "/anime-sap-chieu/"]];

function apiData(path) {
  var res = fetch(API_URL + '/api/v1/' + path, { headers: { 'Accept': 'application/json' } });
  if (!res || !res.ok) throw new Error('AVSub: máy chủ dữ liệu trả HTTP ' + (res ? res.status : 0));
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
// Khoá so tên: phần tên + mùa + phần. "X 2nd Season" = "X (Season 2)" = "X (Phần 2)" = "X 2"; khác mùa thì khác khoá.
function nameKey(s) {
  var t = String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), se = 1, pa = 1;
  t = t.replace(/\b(\d+)(?:st|nd|rd|th) season\b/, function (m, n) { se = +n; return ' '; })
    .replace(/\b(?:season|mua|phan)\s*(\d+)\b/, function (m, n) { se = +n; return ' '; })
    .replace(/\b(?:part|cour)\s*(\d+)\b/, function (m, n) { pa = +n; return ' '; });
  t = t.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (se === 1) t = t.replace(/-(ii|iii|[2-9])$/, function (m, n) { se = n === 'ii' ? 2 : n === 'iii' ? 3 : +n; return ''; });
  return t.length > 2 ? t + '|' + se + '|' + pa : '';
}
function pathOf(url) { return String(url || '').replace(/^https?:\/\/[^\/]+/i, '').replace(/[?#].*$/, '') || '/'; }
function isSite(url) { return /\/phim\/[^\/]+-a\d+(\/|$)/.test(pathOf(url)); }
function siteDoc(path) {
  var url = BASE_URL + path, res = fetch(url, { headers: { 'Referer': BASE_URL + '/' } });
  if (res && res.ok) return Html.parse(res.text(), url);
  if (res && (res.status === 403 || res.status === 503)) throw new Error('CLOUDFLARE: AnimeVietsub chỉ cho trình duyệt vào. Mở nguồn bằng WebView trong ứng dụng rồi tải lại.');
  throw new Error('AVSub: không mở được ' + BASE_URL + ' (HTTP ' + (res ? res.status : 0) + ')');
}
function siteItems(doc) {
  var els = doc.select('.TPostMv'), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i).select('a[href*="/phim/"]').first(), img = els.get(i).select('img').first();
    if (!a) continue;
    var path = pathOf(a.attr('href')), t = els.get(i).select('.Title').first(), name = String((t ? t.text() : '') || a.attr('title') || '').trim();
    if (!name || seen[path]) continue;
    seen[path] = 1;
    var ep = els.get(i).select('.mli-eps, .AAIco-access_time').first();
    out.push({ name: name, link: BASE_URL + path, cover: img ? C.fix(img.attr('data-src') || img.attr('src') || '') : '', description: ep ? String(ep.text() || '').trim() : '', host: BASE_URL });
  }
  return out;
}
function apiSlug(url) { return (/\/phim\/([^\/?#]+-\d{6,})/.exec(url) || [])[1] || ''; }
