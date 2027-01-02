load('config.js');
load('lib_common.js');
load('lib_public.js');
// Mỗi đoạn phim của trang là MP4 cắt khúc có một ảnh PNG 71 byte dán phía trước. Cầu nối của gói APK bỏ phần ảnh (cờ http2 ở
// track.js); trình phát khác không đọc được, nên kho phim công khai đứng trước và YomiHub dùng trang xem của chính Film4K.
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
  if (web) return Response.success(out.concat([{ title: 'Film4K' + (voice ? ' ' + voice : '') + ' (web)', data: 'yhweb:' + BASE_URL + '/watch/' + slug + (at ? '?e=' + at[0].slice(3) : '') }]));
  for (i = 0; i < src.length; i++) if (/\.m3u8/.test(src[i].url || '')) out.push({ title: 'Film4K' + (voice ? ' ' + voice : '') + (src.length > 1 ? ' ' + (i + 1) : ''), data: C.fix(src[i].url) });
  return PUB.reply(out);
}
