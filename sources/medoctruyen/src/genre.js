load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var res = MEDOC.api('/api/genres');
  if (!res || !Array.isArray(res.data)) {
    return Response.error('Dữ liệu thể loại không hợp lệ');
  }
  var out = [], seen = {};
  for (var i = 0; i < res.data.length; i++) {
    var g = res.data[i];
    if (!g || !g.slug || !g.name) continue;
    if (g.type && g.type !== 'genre') continue;
    if (seen[g.slug]) continue;
    seen[g.slug] = 1;
    out.push({
      title: String(g.name).trim(),
      input: BASE_URL + '/browse?genre=' + encodeURIComponent(g.slug),
      script: 'search.js'
    });
  }
  return Response.success(out);
}
