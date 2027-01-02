load('config.js');
load('lib_common.js');
load('lib_madara.js');
jcInstallGuard();
function execute() {
  var out = [], seen = {};
  var jr = C.get(BASE_URL + '/wp-json/wp/v2/wp-manga-genre?per_page=100&orderby=count&order=desc', { headers: { 'Accept': 'application/json' } });
  if (jr && jr.ok) {
    var list = null;
    try { list = jr.json(); } catch (e) {}
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var g = list[i];
        if (!g || !g.name || !g.link || (g.count != null && g.count <= 0)) continue;
        var title = String(g.name).trim();
        if (/[©®™]|jellycomics/i.test(title)) continue;
        var href = C.fix(g.link);
        if (!title || !href || seen[href]) continue;
        seen[href] = 1;
        out.push({ title: title, input: href, script: 'search.js' });
      }
    }
  }
  if (out.length) return Response.success(out);
  var doc = C.html(BASE_URL + '/');
  doc.select("a[href*='/the-loai/']").forEach(function (a) {
    var title = String(a.text() || '').trim();
    var href = C.fix(a.attr('href'));
    if (!title || !href || seen[href] || title.length > 35 || /^thể loại$/i.test(title) || /[©®™]|jellycomics/i.test(title)) return;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'search.js' });
  });
  return Response.success(out);
}
