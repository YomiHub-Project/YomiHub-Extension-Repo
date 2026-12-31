load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

// Trang tập / trang phim lẻ có dữ liệu "episodes":[{"title":"1","episode":1,"servers":[{"serverName","linkM3u8","linkEmbed"}]}]
function execute(url) {
  var raw = String(url || '');
  var cleanUrl = raw.split('#')[0];
  var t = String(C.get(cleanUrl).text() || '').replace(/\\"/g, '"').replace(/\\\//g, '/'), out = [];
  var nm = /\/tap-(\d+)/.exec(cleanUrl) || /#ep=(\d+)/.exec(raw);
  var n = nm ? parseInt(nm[1], 10) : 0;
  var re = /"episode":(\d+),"servers":\[([^\]]*)\]/g, m;
  while ((m = re.exec(t))) {
    if (parseInt(m[1], 10) !== n || out.length) continue;
    var s = /"serverName":"([^"]*)"[^}]*?"linkM3u8":"([^"]*)"[^}]*?"linkEmbed":"([^"]*)"/g, k;
    while ((k = s.exec(m[2]))) if (k[2] || k[3]) out.push({ title: k[1] || 'Server', data: k[2] || k[3] });
  }
  if (!out.length) { m = /property="og:video" content="([^"]+)"/.exec(t); if (m) out.push({ title: 'Server', data: m[1] }); }
  // 0.1.6: cùng tập ở các kho phim công khai
  try {
    var h = C.html(cleanUrl.replace(/\/tap-\d+\/?$/, '')).select('h1, h2'), names = [], all = [], a, reA = /"episode":(\d+),"servers"/g;
    if (h.size()) names.push(h.get(0).text());
    var org = /"(?:origin_name|originName|originalName|original_name)":"([^"]+)"/.exec(t);
    // the page writes "$undefined" when it has no original name
    if (org && org[1].charAt(0) !== '$') names.push(org[1]);
    while ((a = reA.exec(t))) all.push(a[1]);
    PUB.add(out, names, n || 'Full', all);
  } catch (e) {}
  return out.length ? Response.success(out) : Response.error('PhimMoiHD: tập này chưa có server phát.');
}
