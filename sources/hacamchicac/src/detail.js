load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.detail(url);
  if (res && res.code === 0 && res.data && !res.data.author) {
    try {
      var doc = C.html(url, G.req);
      var info = doc.select('.manga-info-details').first();
      if (info) {
        var html = String(info.html() || '');
        var m = /(?:Tác\s*giả|Họa\s*sĩ(?:\s*minh\s*họa)?|Hoạ\s*sĩ(?:\s*minh\s*hoạ)?)\s*:\s*([^<\n]+|<[^>]+>[^<]+<\/[^>]+>)/i.exec(html);
        if (m && m[1]) {
          var a = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          if (a) res.data.author = a;
        }
      }
    } catch (e) {}
  }
  return res;
}
