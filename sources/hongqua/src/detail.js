load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.detail(url);
  for (var i = 0; i < 3 && (!res || res.code !== 0 || !res.data || !res.data.name); i++) {
    sleep(300);
    res = X.detail(url);
  }
  if (res && res.code === 0 && res.data && (!res.data.genres || !res.data.genres.length)) {
    try {
      var r = C.get(url, G.req);
      var html = (r && r.text() || '').replace(/&quot;/g, '"');
      var m = /"tags":\[([^\]]+)\]/.exec(html);
      if (m && m[1]) {
        var arr = JSON.parse('[' + m[1] + ']');
        if (arr && arr.length) res.data.genres = arr.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
      }
    } catch (e) {}
  }
  return res;
}
