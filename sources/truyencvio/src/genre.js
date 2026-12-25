load('config.js');
load('lib_common.js');

function execute() {
  var res = fetch(BASE_URL + '/wp-json/wp/v2/genre?per_page=100');
  if (!res || !res.ok) return Response.error('HTTP ' + (res ? res.status : 0));
  var arr = res.json();
  if (!arr || !arr.length) return Response.success([]);
  var out = [], seen = {};
  for (var i = 0; i < arr.length; i++) {
    var g = arr[i];
    if (!g || !g.id || !g.name || seen[g.id]) continue;
    seen[g.id] = 1;
    out.push({
      title: String(g.name).trim(),
      input: BASE_URL + '/wp-json/wp/v2/manga?genre=' + g.id + '&_embed=1&per_page=20',
      script: 'search.js'
    });
  }
  return Response.success(out);
}
