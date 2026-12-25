load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var els = siteDoc('/').select('a[href*="/the-loai/"]'), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var p = pathOf(els.get(i).attr('href')), t = String(els.get(i).text() || '').trim();
    if (!t || seen[p] || !/^\/the-loai\/[\w-]+\/$/.test(p)) continue;
    seen[p] = 1;
    out.push({ title: t, input: p, script: 'browse.js' });
  }
  return Response.success(out);
}
