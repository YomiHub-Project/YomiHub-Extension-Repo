load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var homeRes = C.check(C.get(BASE_URL + '/', G.req), BASE_URL + '/');
  var html = homeRes.text() || '';
  var mTok = /name=["']csrf-token["']\s+content=["']([^"']+)["']/.exec(html) || /csrf_token\s*=\s*['"]([^'"]+)['"]/.exec(html);
  var csrf = mTok ? mTok[1] : '';
  var sc = '';
  try { sc = homeRes.header ? homeRes.header('set-cookie') : (homeRes.headers && (homeRes.headers['set-cookie'] || homeRes.headers['Set-Cookie']) || ''); } catch (e) {}
  var ck = [], re = /(?:^|,)\s*([A-Za-z0-9_.-]+=[^;,\s]+)/g, m;
  while ((m = re.exec(String(sc || '')))) {
    if (!/^(?:Path|Domain|Expires|Max-Age|SameSite|Priority)=/i.test(m[1])) ck.push(m[1]);
  }
  var hdrs = {
    'Referer': BASE_URL + '/',
    'X-Requested-With': 'XMLHttpRequest',
    'Content-Type': 'application/x-www-form-urlencoded'
  };
  if (csrf) hdrs['X-CSRF-TOKEN'] = csrf;
  if (ck.length) hdrs['Cookie'] = ck.join('; ');
  var res = C.check(C.get(BASE_URL + '/apiSearch', {
    method: 'POST',
    headers: hdrs,
    body: '_token=' + C.enc(csrf) + '&keyword=' + C.enc(q)
  }), BASE_URL + '/apiSearch');
  var raw = res.text() || '';
  try {
    var parsed = JSON.parse(raw);
    if (typeof parsed === 'string') raw = parsed;
  } catch (e) {}
  var doc = Html.parse(raw, BASE_URL);
  var out = [], seen = {};
  var els = doc.select('li');
  for (var i = 0; i < els.size(); i++) {
    var li = els.get(i);
    var a = li.select('a').first();
    if (!a) continue;
    var link = C.fix(a.attr('href'));
    if (!link || seen[link]) continue;
    var name = X.pick(li, 'p.super-title || img@alt || a');
    if (!name) continue;
    seen[link] = 1;
    out.push({
      name: name,
      link: link,
      cover: X.pick(li, 'img@img'),
      description: X.pick(li, 'p.small-title'),
      host: BASE_URL
    });
  }
  return Response.success(out, '');
}
