load('config.js');
load('lib_common.js');
function two(n) { return (n < 10 ? '0' : '') + n; }
function execute(url) {
  var slug = f4Slug(url), j = f4Api('watch/' + slug), eps = j.episodes || [], page = BASE_URL + '/watch/' + slug, seasons = {}, n = 0, out = [], i;
  for (i = 0; i < eps.length; i++) if (!seasons[eps[i].season]) { seasons[eps[i].season] = 1; n++; }
  for (i = 0; i < eps.length; i++) {
    var e = eps[i];
    // tập đã có trong danh sách nhưng trang chưa đưa phim lên
    if (!(e.sources || []).length) continue;
    out.push({ name: (n > 1 ? 'Phần ' + e.season + ' - ' : '') + 'Tập ' + e.episode + (e.title && !/^(?:Tập|Episode)\s*\d+$/i.test(e.title) ? ': ' + e.title : ''), url: page + '?e=s' + two(e.season) + 'e' + two(e.episode), host: BASE_URL });
  }
  if (!eps.length && (j.sources || []).length) out.push({ name: 'Full', url: page, host: BASE_URL });
  if (!out.length) return Response.error('Film4K: trang chưa có bản phát của phim này.');
  return Response.success(out);
}
