load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var r = X.toc(url);
  if (r && r.code === 0 && r.data && r.data.length) return r;
  // 0.1.6: phim lẻ (ví dụ /phim/vung-dat-quy-du) không có liên kết /tap- nhưng có "episode":0,"servers":[...] trong HTML
  try {
    var t = String(C.get(url).text() || '').replace(/\\"/g, '"').replace(/\\\//g, '/');
    var re = /"episode":(\d+),"servers":\[([^\]]*)\]/g, m, seen = {}, out = [];
    var base = String(url || '').split('#')[0].replace(/\/+$/, '');
    while ((m = re.exec(t))) {
      var epNo = parseInt(m[1], 10);
      if (isNaN(epNo) || seen[epNo] || !m[2] || m[2].indexOf('"linkM3u8"') < 0 && m[2].indexOf('"linkEmbed"') < 0) continue;
      seen[epNo] = 1;
      out.push({
        name: epNo === 0 ? 'Full' : ('Tập ' + (epNo < 10 ? '0' + epNo : epNo)),
        url: epNo === 0 ? (base + '#ep=0') : (base + '/tap-' + (epNo < 10 ? '0' + epNo : epNo)),
        host: BASE_URL
      });
    }
    if (out.length) {
      out.sort(function (a, b) {
        var na = parseInt((/(?:#ep=|\/tap-)(\d+)/.exec(a.url) || [])[1] || '0', 10);
        var nb = parseInt((/(?:#ep=|\/tap-)(\d+)/.exec(b.url) || [])[1] || '0', 10);
        return na - nb;
      });
      return Response.success(out);
    }
  } catch (e) {}
  return r;
}
