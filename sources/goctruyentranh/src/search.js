load('config.js');
load('lib_common.js');
load('lib_generic.js');
function parseApi(j, p) {
  var rows = (j && j.result && Array.isArray(j.result.data)) ? j.result.data : [];
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!r || !r.name || !r.nameEn) continue;
    var ch = (r.chapterLatest && r.chapterLatest.length) ? ('Chương ' + r.chapterLatest[0]) : '';
    out.push({
      name: r.name,
      link: BASE_URL + '/truyen/' + r.nameEn,
      cover: r.photo ? C.fix(r.photo) : '',
      description: ch,
      host: BASE_URL
    });
  }
  var hasNext = !!(j && j.result && j.result.next) && out.length > 0;
  return Response.success(out, C.next(hasNext, p));
}
function execute(key, page) {
  var p = C.page(page);
  var k = String(key || '').trim();
  if (/\/api\/v2\/search\?/i.test(k)) {
    var sep = k.indexOf('?') >= 0 ? '&' : '?';
    var url = k + sep + 'p=' + (p - 1);
    return parseApi(C.json(url, G.req), p);
  }
  if (C.isUrl(key)) return X.search(key, page);
  if (!k) return Response.success([], '');
  var j = C.json(BASE_URL + '/api/v2/search?searchValue=' + C.enc(k) + '&p=' + (p - 1), G.req);
  return parseApi(j, p);
}
