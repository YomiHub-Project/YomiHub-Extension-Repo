load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var doc = C.html(C.fix(G.genrePage || '/'), G.req);
  var els = doc.select(G.genre || "a[href*='/the-loai/']"), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var title = String(els.get(i).text() || '').replace(/\s+/g, ' ').trim();
    var input = C.fix(els.get(i).attr('href'));
    // Cucbongunu has broken slug-.html links without numeric IDs that all return the default list
    if (!title || title.length > 40 || !input || !/-\d+\.html$/i.test(input)) continue;
    if (seen[title.toLowerCase()] || seen[input]) continue;
    seen[title.toLowerCase()] = seen[input] = 1;
    out.push({ title: title, input: input, script: 'search.js' });
  }
  return Response.success(out);
}
