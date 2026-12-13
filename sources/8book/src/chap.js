load('config.js');
load('lib_common.js');
load('lib_generic.js');

function parse8BookTxtUrl(html, pageUrl) {
  var m = /<script[^>]*>([\s\S]*?\$\.get\(unescape\([\s\S]*?)<\/script>/i.exec(html);
  if (!m) return '';
  var s = m[1];
  var vars = {};
  var re = /var\s+([a-zA-Z0-9_]+)\s*=\s*("[^"]*"|'[^']*'|-?\d+)(?:\.split\(['"]([^'"]*)['"]\))?\s*;/g;
  var am;
  while ((am = re.exec(s)) !== null) {
    var val = am[2];
    if (val.charAt(0) === '"' || val.charAt(0) === "'") val = val.slice(1, -1);
    else val = parseInt(val, 10);
    if (am[3] !== undefined && typeof val === 'string') val = val.split(am[3]);
    vars[am[1]] = val;
  }
  var qPart = pageUrl.indexOf('?') >= 0 ? pageUrl.split('?')[1] : '';
  qPart = qPart.split(/[&#-]/)[0].replace(/[a-zA-Z.]/g, '');
  var chapId = parseInt(qPart.split('_')[0], 10);
  if (isNaN(chapId)) return '';

  var catid = (/<meta[^>]+name=["']catid["'][^>]+content=["'](\d+)["']/i.exec(html) || [])[1] || '';
  var itemid = (/<meta[^>]+name=["']itemid["'][^>]+content=["'](\d+)["']/i.exec(html) || [])[1] || '';
  if (!catid || !itemid) return '';

  var gp = s.slice(s.indexOf('$.get(unescape('), s.indexOf('$.get(unescape(') + 500);
  var sub = /([a-zA-Z0-9_]+)\[[a-zA-Z0-9_]+\.length-([a-zA-Z0-9_]+)\]\.substr\(([^)]+)\)/.exec(gp);
  if (!sub) return '';
  var arr = vars[sub[1]];
  if (!arr || !arr.length) return '';
  var tailOff = typeof vars[sub[2]] === 'number' ? vars[sub[2]] : 1;
  var secret = String(arr[arr.length - tailOff] || '');
  var args = sub[3].split(',');
  var len = typeof vars[args[1].trim()] === 'number' ? vars[args[1].trim()] : 5;
  var em = /([a-zA-Z0-9_]+)\s*\*\s*([a-zA-Z0-9_]+)\s*%\s*([a-zA-Z0-9_]+)/.exec(args[0]);
  if (!em) return '';
  var mult = vars[em[2]], mod = vars[em[3]];
  if (typeof mult !== 'number' || typeof mod !== 'number' || !mod) return '';
  var suffix = secret.substr((chapId * mult) % mod, len);
  var txtHost = /^https?:\/\/[^/]*8book\.com/i.test(BASE_URL) ? BASE_URL.replace('//www.', '//') : 'https://8book.com';
  return txtHost + '/txt/' + catid + '/' + itemid + '/' + chapId + suffix + '.html';
}

function execute(url) {
  var u = C.fix(url);
  var res = C.check(C.get(u, G.req), u);
  var html = res.text();
  var txtUrl = parse8BookTxtUrl(html, u);
  if (txtUrl) {
    var tr = C.get(txtUrl, { headers: { 'Referer': u } });
    if (tr && tr.ok) {
      var body = (tr.text() || '').replace(/<!--\|[\s\S]*?\|-->/g, '').trim();
      if (body.length > 20 && body.indexOf('<title>404.') < 0) {
        var doc = Html.parse('<div id="c">' + body + '</div>', txtUrl);
        var clean = C.cleanContent(doc.select('#c').first());
        if (clean && clean.length > 20) return Response.success(clean);
      }
    }
  }
  return X.text(url);
}
