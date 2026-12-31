load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var els = C.html(BASE_URL + '/kham-pha').select("a[href*='?the-loai=']"), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var href = C.fix(els.get(i).attr('href')), title = String(els.get(i).text() || '').replace(/\s*[\d.,]+\s*$/, '').trim();
    if (!title || seen[href]) continue;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'search.js' });
  }
  return Response.success(out);
}
