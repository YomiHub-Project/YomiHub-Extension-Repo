load('config.js');
load('lib_common.js');
load('lib_madara.js');

function execute() {
  var doc = C.html(BASE_URL + '/?s=&post_type=wp-manga');
  var els = doc.select('a[href*="/genre/"]');
  var out = [];
  var seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = C.fix(a.attr('href'));
    var title = String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (!href || !title || seen[href]) continue;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'search.js' });
  }
  return Response.success(out);
}
