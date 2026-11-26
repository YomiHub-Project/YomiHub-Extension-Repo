C.get = function (url, opt) {
  opt = opt || {};
  var h = { 'Referer': BASE_URL + '/' };
  if (opt.headers) for (var k in opt.headers) h[k] = opt.headers[k];
  var ck = localStorage.getItem('ck75') || '';
  if (ck && !h.Cookie) h.Cookie = ck;
  var r = fetch(url, { method: opt.method, headers: h, body: opt.body });
  for (var tries = 0; r && r.status === 429 && tries < 3 && !C.cf(r); tries++) {
    sleep(1500 * (tries + 1));
    r = fetch(url, { method: opt.method, headers: h, body: opt.body });
  }
  for (var gt = 0; gt < 3 && r && r.status === 403 && !C.cf(r); gt++) {
    var body = r.text() || '';
    if (body.indexOf('window.location.href') < 0) break;
    var sc = r.header('set-cookie') || '';
    if (!sc) break;
    var map = {};
    if (ck) {
      var oldp = String(ck).split(';');
      for (var oi = 0; oi < oldp.length; oi++) {
        var eq = oldp[oi].indexOf('=');
        if (eq > 0) map[oldp[oi].slice(0, eq).trim()] = oldp[oi].slice(eq + 1).trim();
      }
    }
    var parts = String(sc).split(/,(?=\s*[A-Za-z0-9_-]+=)/);
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split(';')[0].trim();
      var eq2 = kv.indexOf('=');
      if (eq2 > 0) map[kv.slice(0, eq2).trim()] = kv.slice(eq2 + 1).trim();
    }
    var pairs = [];
    for (var mk in map) pairs.push(mk + '=' + map[mk]);
    if (!pairs.length) break;
    ck = pairs.join('; ');
    localStorage.setItem('ck75', ck);
    try { localCookie.setCookie(ck); } catch (e) {}
    h.Cookie = ck;
    sleep(250);
    r = fetch(url, { method: opt.method, headers: h, body: opt.body });
  }
  return r;
};
