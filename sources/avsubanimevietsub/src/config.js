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

// 0.1.6.2: máy chủ dữ liệu có lúc treo 20 giây rồi báo lỗi 522, mỗi lần tìm phim hỏi nhiều lượt nên chờ cả phút. Treo một lần thì
// nghỉ 10 phút, trong lúc đó dùng các danh sách khác.
function apiData(path) {
  var off = 0, t = Date.now();
  try { off = +localStorage.getItem('avs_api_off') || 0; } catch (e) {}
  if (off > t && off < t + 620000) throw new Error('AVSub: máy chủ dữ liệu đang nghẽn, thử lại sau ít phút');
  var res = null;
  try { res = fetch(API_URL + '/api/v1/' + path, { headers: { 'Accept': 'application/json' } }); } catch (e) {}
  G.slow = Date.now() - t > 8000; // trả lời được nhưng rất chậm: tìm kiếm không hỏi thêm các tên khác
  if (G.slow && !(res && res.ok)) try { localStorage.setItem('avs_api_off', String(Date.now() + 600000)); } catch (e) {}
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
// 0.1.6.2: G.web = YomiHub xin trang phát. Trang chỉ nhận trình duyệt thì đọc bằng chính WebView của ứng dụng; trang đòi xác minh thì
// kết quả rỗng, người dùng tự xác minh khi mở WebView.
var SITE_JS = "if(window.__yhs)return;window.__yhs=1;fetch('PATH',{credentials:'include'}).then(function(r){return r.ok?r.text():''}).then(function(t){if(t)done(t);else window.__yhs=0;},function(){window.__yhs=0;});";
function siteDoc(path) {
  var url = BASE_URL + path, res = null;
  if (!G.closed) try { res = fetch(url, { headers: { 'Referer': BASE_URL + '/' } }); } catch (e) { if (!G.web) throw e; }
  if (res && res.ok) return Html.parse(res.text(), url);
  if (G.web) {
    G.closed = 1;
    var t = fetch(BASE_URL + '/', { webEval: SITE_JS.replace('PATH', path.replace(/['\\\s]/g, encodeURIComponent)), webTime: G.web > 1 ? G.web : 0 }).text();
    if (t) return Html.parse(t, url);
  }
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
// 0.1.5: danh sách phim và số tập công khai của NguonC, dùng khi trang chặn ứng dụng (403) hoặc kho phát được còn thiếu tập.
var NC_URL = 'https://phim.nguonc.com';
function ncJson(path) {
  for (var i = 0; i < 2; i++) {
    if (i) sleep(1200);
    try { var r = fetch(NC_URL + '/api/' + path, { headers: { 'Accept': 'application/json' } }); if (r && r.ok) return JSON.parse(r.text()); if (r && r.status === 404) return {}; } catch (e) {}
  }
  return {};
}
function ncSlug(url) { return (/^https:\/\/phim\.nguonc\.com\/phim\/([^\/?#]+)/.exec(url) || [])[1] || ''; }
function ncSearch(q) {
  var j = ncJson('films/search?keyword=' + encodeURIComponent(q) + '&page=1'), l = j.items || (j.data && j.data.items) || [], out = [];
  for (var i = 0; i < l.length; i++) out.push({ name: l[i].name, origin_name: l[i].original_name || l[i].origin_name || '', slug: l[i].slug, year: l[i].year, cover: l[i].poster_url || l[i].thumb_url || '', progress: l[i].current_episode || '' });
  return out;
}
// { name, origin_name, year, anime, genres, eps: ['1', '2'…] }; null khi không đọc được
function ncFilm(slug) {
  var j = ncJson('film/' + slug), m = j.movie || (j.data && j.data.movie), i, k;
  if (!m) return null;
  var f = { name: m.name, origin_name: m.original_name || m.origin_name || '', slug: slug, year: parseInt(m.year, 10) || 0, cover: m.poster_url || m.thumb_url || '', content: String(m.description || '').replace(/<[^>]+>/g, '').trim(), progress: m.current_episode || '', genres: [], anime: false, eps: [] }, cat = m.category || {}, seen = {}, sv = m.episodes || [];
  for (var g in cat) {
    var gn = String((cat[g].group || {}).name || ''), l = cat[g].list || [];
    for (i = 0; i < l.length; i++) {
      if (/thể loại/i.test(gn)) f.genres.push(l[i].name);
      if (/hoạt hình|anime/i.test(l[i].name)) f.anime = true;
      if (/năm/i.test(gn) && !f.year) f.year = parseInt(l[i].name, 10) || 0;
    }
  }
  for (i = 0; i < sv.length; i++) {
    var it = sv[i].items || sv[i].server_data || [];
    for (k = 0; k < it.length; k++) { var n = String(it[k].name || '').trim(); if (n && !seen[n]) { seen[n] = 1; f.eps.push(n); } }
  }
  return f;
}
// cùng phim trong danh sách của NguonC, null khi không chắc chắn (cần lib_public.js)
function ncSame(m) {
  var k = PUB.keys([m.name, m.origin_name]), l = [], f = null;
  for (var i = 0; i < k.ask.length && !l.length; i++) l = PUB.pick(k, ncSearch(PUB.query(k.ask[i])), PUB.year(m.year || m.publish_year), {});
  if (l.length === 1) f = ncFilm(l[0].slug);
  return f && f.anime ? f : null;
}
function ncEpUrl(slug, name) { return NC_URL + '/phim/' + slug + '?tap=' + encodeURIComponent(name); }
function apiSlug(url) { return (/\/phim\/([^\/?#]+-\d{6,})/.exec(url) || [])[1] || ''; }
