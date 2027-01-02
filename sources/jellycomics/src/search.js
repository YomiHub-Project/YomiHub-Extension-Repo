load('config.js');
load('lib_common.js');
load('lib_generic.js');
jcInstallGuard();
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var res = X.search(q, page);
  if (res && res.code === 0 && res.data && res.data.length) return res;
  if (C.page(page) === 1) {
    try {
      var j = C.json(BASE_URL + '/wp-json/manga-search/v1/search?q=' + C.enc(q), G.req);
      var rows = (j && Array.isArray(j.results)) ? j.results : [];
      var out = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || !r.title || !r.url) continue;
        var u = String(r.url).replace(/^https?:\/\/[^/]+/i, BASE_URL);
        out.push({ name: r.title, link: u, cover: r.thumb ? C.fix(r.thumb) : '', description: r.alias || '', host: BASE_URL });
      }
      if (out.length) return Response.success(out, '');
    } catch (e) {}
  }
  return res;
}
