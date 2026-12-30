load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var res = X.search(key, page);
  if (!res || res.code !== 0 || !res.data || !res.data.length) return res;
  var need = false;
  for (var i = 0; i < res.data.length; i++) if (!res.data[i].cover) { need = true; break; }
  if (!need) return res;
  try {
    var p = C.page(page);
    var u = C.fix(String(G.search || '').replace(/\[([^\]]*)\]/g, function (_, s) { return p > 1 ? s : ''; }).replace(/\{q\}/g, encodeURIComponent(String(key || ''))).replace(/\{p\}/g, String(p)));
    var r = C.get(u, G.req);
    var un = (r ? (r.text() || '') : '').replace(/\\"/g, '"').replace(/\\\//g, '/');
    var map = {}, m;
    var re = /"slug":"([^"]+)","description":"[\s\S]{0,4000}?"thumbnail":"(https?:\/\/[^"]+)"(?:,"poster":"(https?:\/\/[^"]+)")?/g;
    while ((m = re.exec(un)) !== null) map[m[1]] = m[3] || m[2] || '';
    for (var j = 0; j < res.data.length; j++) {
      if (res.data[j].cover) continue;
      var sm = /\/phim\/([^\/?#]+)/.exec(String(res.data[j].link || ''));
      if (sm && map[sm[1]]) res.data[j].cover = map[sm[1]];
    }
  } catch (e) {}
  return res;
}
