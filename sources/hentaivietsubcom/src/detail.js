load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.detail(url);
  if (res && res.code === 0 && res.data && (!res.data.genres || !res.data.genres.length)) {
    try {
      var r = C.get(url, G.req);
      var html = r ? (r.text() || '') : '';
      var h1i = html.indexOf('<h1');
      if (h1i >= 0) {
        var sub = html.slice(h1i, h1i + 3500);
        var gs = [], seen = {}, re = /\/the-loai\/[^"]+"[^>]*>([^<]+)</g, m;
        while ((m = re.exec(sub)) !== null) {
          var t = String(m[1] || '').replace(/\s+/g, ' ').trim();
          if (t && !seen[t]) { seen[t] = 1; gs.push(t); }
        }
        if (gs.length) res.data.genres = gs;
      }
    } catch (e) {}
  }
  return res;
}
