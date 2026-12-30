load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.detail(url);
  if (res && res.code === 0 && res.data && (!res.data.author || !res.data.detail)) {
    try {
      var doc = C.html(url, G.req);
      var ps = doc.select('p');
      var status = '';
      for (var i = 0; i < ps.size(); i++) {
        var t = String(ps.get(i).text() || '').replace(/\s+/g, ' ').trim();
        var am = /^Tác\s*giả\s*:\s*(.+)$/i.exec(t);
        if (am && am[1] && !res.data.author) res.data.author = am[1].trim();
        var sm = /^Tình\s*trạng\s*:\s*(.+)$/i.exec(t);
        if (sm && sm[1] && !status) status = sm[1].trim();
      }
      if (status) {
        if (!res.data.detail) res.data.detail = 'Tình trạng: ' + status;
        res.data.ongoing = C.ongoing(status);
      }
    } catch (e) {}
  }
  return res;
}
