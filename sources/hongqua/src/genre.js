load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute() {
  var doc = C.html(BASE_URL + '/category', G.req);
  var links = doc.select("a[href^='/category/']");
  var out = [], seen = {};
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var href = String(a.attr('href') || '').trim().split('?')[0].split('#')[0];
    var title = String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (!href || !title || title.length > 20 || seen[href]) continue;
    seen[href] = 1;
    out.push({ title: title, input: BASE_URL + href + '[?page={p}]', script: 'browse.js' });
  }
  return Response.success(out);
}
