load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var gUrl = C.fix(url).replace(/[?#].*$/, '');
  if (gUrl.charAt(gUrl.length - 1) !== '/') gUrl += '/';
  var res = C.check(C.get(gUrl, G.req), gUrl);
  var html = res.text() || '';
  var maxP = 0;
  var re = /\?p=(\d+)/g, m;
  while ((m = re.exec(html))) {
    var n = parseInt(m[1], 10);
    if (n > maxP && n < 200) maxP = n;
  }
  var out = [];
  if (maxP === 0) {
    out.push({ name: 'Gallery', url: gUrl, host: BASE_URL });
  } else {
    for (var p = 0; p <= maxP; p++) {
      out.push({ name: 'Trang ' + (p + 1) + ' (' + (p * 20 + 1) + '-' + ((p + 1) * 20) + ')', url: p === 0 ? gUrl : (gUrl + '?p=' + p), host: BASE_URL });
    }
  }
  return Response.success(out);
}
