load('config.js');
load('lib_common.js');
load('lib_public.js');
// Mỗi đoạn phim của trang là MP4 cắt khúc nằm trong một ảnh PNG (khối "raWa"). Cầu nối của gói APK lấy phần phim ra (cờ http2 ở
// track.js); ở YomiHub và Mangayomi, hosts/mangayomi.tail.js (cờ inPng) chỉ cho trình phát đúng khúc byte của phim. Cả hai không mở trang.
// Trang dò trình chặn quảng cáo rồi phủ khung ".unit-guard" lên phim; "#yhhide=" cho YomiHub (sau 0.7.7) biết phải ẩn gì trên trang.
var HIDE = ['.unit-guard'];
function execute(url) {
  var web = /#web$/.test(String(url)), raw = String(url || '').replace(/#.*$/, ''), slug = f4Slug(raw);
  var at = /[?&]e=s(\d+)e(\d+)/i.exec(raw), season = at ? +at[1] : 0, no = at ? +at[2] : 0;
  var j = f4Api('watch/' + slug), m = j.movie, eps = j.episodes || [], src = j.sources || [], names = [], i;
  for (i = 0; i < eps.length; i++) {
    if (eps[i].season !== season) continue;
    names.push('Tập ' + eps[i].episode);
    if (eps[i].episode === no) src = eps[i].sources || [];
  }
  var opt = PUB.span(names), genre = ((m.genres || {}).en || []).join();
  // năm của trang là năm của phần đầu
  opt.year = season > 1 ? 0 : PUB.year(m.year);
  opt.anime = /animation/i.test(genre) && /^(?:JP|CN)$/.test(m.countryCode || '');
  var title = [f4Text(m.title), (m.title || {}).en].filter(function (x) { return x; }).map(function (x) {
    return x.replace(/\s*\([^)]*(?:bản|cam|hd)[^)]*\)\s*$/i, '') + (season > 1 ? ' Phần ' + season : '');
  });
  var out = PUB.servers(title, at ? 'Tập ' + no : 'Full', opt), voice = f4Voice(m);
  // tiếng cần nghe: thuyết minh / lồng tiếng Việt nếu có, không thì tiếng gốc của phim
  var lang = m.viDub ? 'vie' : { US: 'eng', GB: 'eng', AU: 'eng', CA: 'eng', JP: 'jpn', KR: 'kor', CN: 'chi', TW: 'chi', HK: 'chi', TH: 'tha', FR: 'fre', IN: 'hin' }[m.countryCode] || '';
  for (i = 0; i < src.length; i++) if (/\.m3u8/.test(src[i].url || '')) out.push({ title: 'Film4K' + (voice ? ' ' + voice : '') + (src.length > 1 ? ' ' + (i + 1) : ''), data: C.fix(src[i].url) + (lang ? '#a=' + lang : '') });
  if (web) out.push({ title: 'Film4K' + (voice ? ' ' + voice : '') + ' (web)', data: 'yhweb:' + BASE_URL + '/watch/' + slug + (at ? '?e=' + at[0].slice(3) : '') + '#yhhide=' + encodeURIComponent(HIDE.join('\n')) });
  return PUB.reply(out);
}
