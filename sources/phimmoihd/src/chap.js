load('config.js');
load('lib_common.js');
load('lib_generic.js');

// Trang tập có dữ liệu "episodes":[{"title":"1","episode":1,"servers":[{"serverName","linkM3u8","linkEmbed"}]}]
function execute(url) {
  var t = String(C.get(url).text() || '').replace(/\\"/g, '"').replace(/\\\//g, '/'), out = [];
  var n = parseInt((/\/tap-(\d+)/.exec(url) || [])[1], 10);
  var re = /"episode":(\d+),"servers":\[([^\]]*)\]/g, m;
  while ((m = re.exec(t))) {
    if (parseInt(m[1], 10) !== n || out.length) continue;
    var s = /"serverName":"([^"]*)"[^}]*?"linkM3u8":"([^"]*)"[^}]*?"linkEmbed":"([^"]*)"/g, k;
    while ((k = s.exec(m[2]))) if (k[2] || k[3]) out.push({ title: k[1] || 'Server', data: k[2] || k[3] });
  }
  if (!out.length) { m = /property="og:video" content="([^"]+)"/.exec(t); if (m) out.push({ title: 'Server', data: m[1] }); }
  return out.length ? Response.success(out) : Response.error('PhimMoiHD: tập này chưa có server phát.');
}
