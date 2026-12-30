load('config.js');
load('lib_common.js');
load('lib_generic.js');
function hhFillCovers(res, pageUrl) {
  if (!res || res.code !== 0 || !res.data || !res.data.length) return res;
  var need = false;
  for (var i = 0; i < res.data.length; i++) if (!res.data[i].cover) { need = true; break; }
  if (!need) return res;
  try {
    var r = C.get(pageUrl, G.req);
    var body = r ? (r.text() || '') : '';
    var un = body.replace(/\\"/g, '"').replace(/\\\//g, '/');
    var map = {};
    var re = /"slug":"([^"]+)","description":"[\s\S]{0,4000}?"thumbnail":"(https?:\/\/[^"]+)"(?:,"poster":"(https?:\/\/[^"]+)")?/g;
    var m;
    while ((m = re.exec(un)) !== null) {
      map[m[1]] = m[3] || m[2] || '';
    }
    if (!Object.keys(map).length) {
      var re2 = /"slug":"([^"]+)"[^{}]{0,2500}?"poster":"(https?:\/\/[^"]+)"/g;
      while ((m = re2.exec(un)) !== null) if (!map[m[1]]) map[m[1]] = m[2];
    }
    for (var j = 0; j < res.data.length; j++) {
      if (res.data[j].cover) continue;
      var sm = /\/phim\/([^\/?#]+)/.exec(String(res.data[j].link || ''));
      if (sm && map[sm[1]]) res.data[j].cover = map[sm[1]];
    }
  } catch (e) {}
  return res;
}
function execute(input, page) {
  var res = X.browse(input, page);
  var p = C.page(page);
  var tpl = (G.tabs && G.tabs[input]) || input || '/';
  var path = String(tpl).replace(/\[([^\]]*)\]/g, function (_, s) { return p > 1 ? s : ''; }).replace(/\{p\}/g, String(p));
  return hhFillCovers(res, C.fix(path));
}
