load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var res = X.search(key, page);
  if (res && res.code === 0 && res.data && res.data.length) return res;
  if (C.page(page) === 1) {
    var q = String(key || '').replace(/\s+/g, ' ').trim();
    if (q) {
      try {
        var rows = C.json(BASE_URL + '/wp-json/initlise/v1/search?term=' + C.enc(q), G.req);
        if (Array.isArray(rows) && rows.length) {
          var out = [];
          for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            if (!r || !r.url) continue;
            var name = String(r.title || '').replace(/<[^>]+>/g, '').trim();
            if (!name) continue;
            out.push({ name: name, link: C.fix(r.url), cover: r.thumb ? C.fix(r.thumb) : '', description: r.category || '', host: BASE_URL });
          }
          if (out.length) return Response.success(out, '');
        }
      } catch (e) {}
      var cut = q.split(/[-–—:|]/)[0].trim();
      if (cut && cut !== q) {
        var r2 = X.search(cut, page);
        if (r2 && r2.code === 0 && r2.data && r2.data.length) return r2;
      }
      var words = q.split(/\s+/);
      if (words.length > 3) {
        var r3 = X.search(words.slice(0, 3).join(' '), page);
        if (r3 && r3.code === 0 && r3.data && r3.data.length) return r3;
      }
    }
  }
  return res;
}
