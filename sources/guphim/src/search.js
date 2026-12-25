load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page); // mục thể loại, quốc gia
  if (C.page(page) > 1) return Response.success([]);
  var d = C.json(BASE_URL + '/api/v1/search?q=' + C.enc(String(key || '').trim()));
  var list = d.data || d.items || d.results || d.movies || d, out = [];
  if (!Array.isArray(list)) list = list.items || list.movies || list.results || [];
  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    if (m && m.slug && m.name) out.push({ name: m.name, link: BASE_URL + '/xem-phim-' + m.slug, cover: C.fix(m.poster || m.poster_url || m.thumb || m.thumb_url || ''), description: m.origin_name || '', host: BASE_URL });
  }
  return Response.success(out);
}
