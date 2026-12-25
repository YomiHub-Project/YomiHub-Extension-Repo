load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute() {
  var doc = C.html(BASE_URL + '/truyen', G.req);
  var out = [], seen = {};
  var links = doc.select("a[href*='/the-loai/']");
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var title = String(a.text() || '').replace(/\s+/g, ' ').trim();
    var href = C.fix(a.attr('href'));
    if (!title || !href || seen[href] || title.length > 40) continue;
    seen[href] = 1;
    out.push({ title: title, input: href + '[?page={p}]', script: 'browse.js' });
  }
  return Response.success(out);
}
