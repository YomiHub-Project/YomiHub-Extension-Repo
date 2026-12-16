load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(data) {
  var rawUrl = String(data || '').trim();
  var ua = (G.req && G.req.headers && G.req.headers['User-Agent']) || '';
  var vm = /\/player\/[^\/]+\/(v1_[A-Za-z0-9_-]+)/.exec(rawUrl);
  if (vm && vm[1]) {
    return X.nativeTrack(BASE_URL + '/video/public/' + vm[1] + '/360p.mp4', rawUrl, ua);
  }
  var sm = /\/player\/(\d+)(?:[\/?#]|$)/.exec(rawUrl);
  if (sm && sm[1]) {
    var dUrl = BASE_URL + '/detail?series_id=' + sm[1];
    for (var t = 0; t < 3; t++) {
      try {
        var r = C.get(dUrl, G.req);
        var txt = (r && r.text()) || '';
        if (txt && txt.indexOf('_$jsvmprt') < 0) {
          var vl = /"vid_list"\s*:\s*\[\s*"([^"]+)"/.exec(txt) || /\\"vid_list\\"\s*:\s*\[\s*\\"([^\\"]+)\\"/.exec(txt);
          if (vl && vl[1]) {
            return X.nativeTrack(BASE_URL + '/video/public/' + vl[1] + '/360p.mp4', rawUrl, ua);
          }
          break;
        }
      } catch (e) {}
      sleep(300);
    }
  }
  var res = X.track(rawUrl);
  for (var i = 0; i < 3 && (!res || res.code !== 0 || !res.data || !res.data.data); i++) {
    sleep(300);
    res = X.track(rawUrl);
  }
  return res;
}
