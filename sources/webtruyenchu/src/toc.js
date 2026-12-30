load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = String(url || '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  var m = /\/truyen\/([^\/]+)$/.exec(u);
  if (m) {
    var slug = m[1];
    var chapters = [];
    var seen = {};
    var page = 0;
    var totalPages = 1;
    var maxPages = 50;
    while (page < totalPages && page < maxPages) {
      var apiUrl = BASE_URL + '/api/truyen/' + encodeURIComponent(slug) + '/chuong?page=' + page + '&size=200';
      var r = fetch(apiUrl, { headers: { 'Accept': 'application/json', 'Referer': u } });
      if (!r || !r.ok) break;
      var j = null;
      try { j = r.json(); } catch (e) { break; }
      var data = j && j.data;
      if (!data || !data.length) break;
      for (var i = 0; i < data.length; i++) {
        var it = data[i];
        if (!it || !it.slug) continue;
        var cUrl = BASE_URL + '/truyen/' + slug + '/' + it.slug;
        if (seen[cUrl]) continue;
        seen[cUrl] = 1;
        var name = String(it.ten || ('Chương ' + (it.soChuong || (chapters.length + 1)))).trim();
        chapters.push({ name: name, url: cUrl, host: BASE_URL });
      }
      if (j.meta && j.meta.totalPages) totalPages = parseInt(j.meta.totalPages, 10) || 1;
      else if (data.length < 200) break;
      page++;
    }
    if (chapters.length > 0) return Response.success(chapters);
  }
  return X.toc(url);
}
