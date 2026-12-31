load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

// 0.1.7: phân tích toàn bộ mảng servers (không phụ thuộc thứ tự trường), đủ tên miền, luồng trực tiếp (.m3u8/.mp4) đứng trước rồi nối kho phim công khai
function pmUnwrap(u) {
  u = String(u || '').replace(/\\\//g, '/').trim();
  if (!u) return '';
  var m = /[?&](?:url|file|src|link)=([^&#]+)/i.exec(u);
  if (m) {
    try {
      var inner = decodeURIComponent(m[1]).trim();
      if (/^https?:\/\//i.test(inner) && /\.(?:m3u8|mp4)$/i.test(inner.split(/[?#]/)[0])) return inner;
    } catch (e) {}
  }
  return C.fix(u);
}
function pmDirect(u) { return /\.(?:m3u8|mp4)$/i.test(String(u || '').split(/[?#]/)[0]); }

function execute(url) {
  var raw = String(url || '');
  var cleanUrl = raw.split('#')[0];
  var t = String(C.get(cleanUrl).text() || '').replace(/\\"/g, '"').replace(/\\\//g, '/');
  var nm = /\/tap-(\d+)/.exec(cleanUrl) || /#ep=(\d+)/.exec(raw);
  var n = nm ? parseInt(nm[1], 10) : 0;
  var re = /"episode":(\d+),"servers":\[([^\]]*)\]/g, m, direct = [], other = [], seen = {}, web = '';
  while ((m = re.exec(t))) {
    if (parseInt(m[1], 10) !== n || direct.length || other.length) continue;
    var items = [];
    try {
      items = JSON.parse('[' + m[2] + ']');
    } catch (e) {
      var s = /"serverName":"([^"]*)"[^}]*?"linkM3u8":"([^"]*)"[^}]*?"linkEmbed":"([^"]*)"/g, k;
      while ((k = s.exec(m[2]))) items.push({ serverName: k[1], linkM3u8: k[2], linkEmbed: k[3] });
    }
    for (var i = 0; i < items.length; i++) {
      var sv = items[i] || {};
      // 0.1.7: trang xem chạy quảng cáo 50 giây trước phim, YomiHub tưởng hết tập và nhảy sang tập sau. Máy chủ web mở thẳng trang phát của phim.
      if (!web && /^https?:\/\/[^\/]+\/video\/[\w-]+$/.test(sv.linkEmbed || '')) web = sv.linkEmbed;
      var u0 = pmUnwrap(sv.linkM3u8 || sv.linkEmbed || '');
      if (!u0 || !/^https?:\/\//i.test(u0) || seen[u0]) continue;
      seen[u0] = 1;
      var entry = { title: sv.serverName || 'Server', data: u0 };
      if (pmDirect(u0)) direct.push(entry);
      else other.push(entry);
    }
  }
  var out = direct.concat(other);
  if (!out.length) {
    m = /property="og:video" content="([^"]+)"/.exec(t);
    if (m && m[1]) {
      var ov = C.fix(m[1]);
      if (/^https?:\/\//i.test(ov)) out.push({ title: 'Server', data: ov });
    }
  }
  // 0.1.6: cùng tập ở các kho phim công khai
  try {
    var doc = C.html(cleanUrl.replace(/\/tap-\d+\/?$/, '')), h = doc.select('h1, h2'), names = [], all = [], a, reA = /"episode":(\d+),"servers"/g;
    if (h.size()) names.push(h.get(0).text());
    var org = /"(?:origin_name|originName|originalName|original_name)":"([^"]+)"/.exec(t);
    // the page writes "$undefined" when it has no original name
    if (org && org[1].charAt(0) !== '$') names.push(org[1]);
    while ((a = reA.exec(t))) all.push(a[1]);
    var opt = { year: PUB.pageYear(doc) };
    if (!opt.year) {
      var ym = /"(?:year|publish_year)":\s*"?((?:19|20)\d\d)"?/.exec(t);
      if (ym) opt.year = PUB.year(ym[1]);
    }
    var gEls = doc.select("main a[href^='/the-loai/']");
    for (var gi = 0; gi < gEls.size(); gi++) if (/hoạt hình|anime/i.test(gEls.get(gi).text())) opt.anime = true;
    PUB.add(out, names, n || 'Full', all, opt);
  } catch (e) {}
  if (web && /#web$/.test(raw)) out.push({ title: 'PhimMoiHD (web)', data: 'yhweb:' + web });
  return out.length ? Response.success(out) : Response.error('PhimMoiHD: tập này chưa có server phát.');
}
