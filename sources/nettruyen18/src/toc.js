load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var detailUrl = C.fix(url);
  var res = C.check(C.get(detailUrl, G.req), detailUrl);
  var html = res.text() || '';
  var mId = /comicId\s*=\s*['"]?(\d+)/i.exec(html);
  if (mId && mId[1]) {
    var apiUrl = BASE_URL + '/Comic/Services/ComicService.asmx/ProcessChapterList?comicId=' + mId[1];
    var hdrs = { 'Referer': detailUrl, 'X-Requested-With': 'XMLHttpRequest' };
    var ar = C.get(apiUrl, { headers: hdrs });
    if (ar && ar.ok) {
      var j = null;
      try { j = ar.json(); } catch (e) {}
      var chs = j && j.chapters;
      if (Array.isArray(chs) && chs.length) {
        var out = [], seen = {};
        for (var i = chs.length - 1; i >= 0; i--) {
          var c = chs[i];
          if (!c || !c.url) continue;
          var u = C.fix(c.url);
          if (!u || seen[u]) continue;
          seen[u] = 1;
          out.push({ name: String(c.name || '').trim() || ('Chương ' + (out.length + 1)), url: u, host: BASE_URL });
        }
        if (out.length) return Response.success(out);
      }
    }
  }
  return X.toc(url);
}
