load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var detailUrl = C.fix(url);
  var res = C.check(C.get(detailUrl, G.req), detailUrl);
  var html = res.text() || '';
  var idM = /\bcomic\s*=\s*\{[\s\S]*?id\s*:\s*["'`]([^"'`]+)["'`]/.exec(html);
  var slugM = /\bcomic\s*=\s*\{[\s\S]*?nameEn\s*:\s*["'`]([^"'`]+)["'`]/.exec(html);
  var slug = (slugM && slugM[1]) || detailUrl.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop();
  if (idM && idM[1] && slug) {
    var sc = '';
    try {
      sc = res.header ? res.header('set-cookie') : (res.headers && (res.headers['set-cookie'] || res.headers['Set-Cookie']) || '');
      if (Array.isArray(sc)) sc = sc.join(', ');
    } catch (e) {}
    var ck = [], re = /(?:^|,)\s*([A-Za-z0-9_.-]+=[^;,\s]+)/g, m;
    while ((m = re.exec(String(sc || '')))) {
      if (!/^(?:Path|Domain|Expires|Max-Age|SameSite|Priority)=/i.test(m[1])) ck.push(m[1]);
    }
    var hdrs = {
      'Referer': detailUrl,
      'X-Requested-With': 'XMLHttpRequest'
    };
    if (ck.length) hdrs['Cookie'] = ck.join('; ');
    var apiRes = C.get(BASE_URL + '/api/comic/' + C.enc(idM[1]) + '/chapter?offset=0&limit=-1', { headers: hdrs });
    if (apiRes && apiRes.ok) {
      var j = null;
      try { j = apiRes.json(); } catch (e) {}
      var chs = j && j.status === true && j.result && j.result.chapters;
      if (Array.isArray(chs) && chs.length) {
        var list = [], seen = {};
        for (var i = chs.length - 1; i >= 0; i--) {
          var ch = chs[i];
          if (!ch || ch.display === false || ch.numberChapter == null) continue;
          var chUrl = BASE_URL + '/truyen/' + slug + '/chuong-' + ch.numberChapter;
          if (seen[chUrl]) continue;
          seen[chUrl] = 1;
          var nm = '#' + ch.numberChapter;
          if (ch.name && ch.name !== 'N/A') nm += ' ' + String(ch.name).trim();
          else if (ch.stringUpdateTime) nm += ' ' + String(ch.stringUpdateTime).trim();
          var locked = !!(ch.type && ch.type !== 'NORMAL');
          if (locked) nm += ' 🔒';
          list.push({ name: nm, url: chUrl, pay: locked, host: BASE_URL });
        }
        if (list.length) return Response.success(list);
      }
    }
  }
  return X.toc(url);
}
