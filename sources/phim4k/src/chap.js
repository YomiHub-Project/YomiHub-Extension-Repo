load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

function p4kUnwrap(u) {
  u = String(u || '').replace(/\\\//g, '/').trim();
  if (!u) return '';
  var m = /[?&](?:url|file|src|link)=([^&#]+)/i.exec(u);
  if (m) {
    try {
      var inner = decodeURIComponent(m[1]).trim();
      if (/^https?:\/\//i.test(inner) && /\.(?:m3u8|mp4)$/i.test(inner.split(/[?#]/)[0])) {
        return inner;
      }
    } catch (e) {}
  }
  return p4kFixUrl(u);
}

function p4kDirect(u) {
  return /\.(?:m3u8|mp4)$/i.test(String(u || '').split(/[?#]/)[0]);
}

function p4kReadPlayer(html) {
  var m = /id="rx-player-data"[^>]*>([\s\S]*?)<\/script>/i.exec(String(html || ''));
  if (!m) return null;
  try {
    return JSON.parse(m[1].trim());
  } catch (e) {
    return null;
  }
}

function p4kPushServer(direct, other, seen, title, rawUrl) {
  var u = p4kUnwrap(rawUrl);
  if (!u || !/^https?:\/\//i.test(u) || seen[u]) return;
  seen[u] = 1;
  var entry = { title: title || 'Server', data: u };
  if (p4kDirect(u)) direct.push(entry);
  else other.push(entry);
}

function execute(url) {
  var raw = String(url || '').split('#')[0];
  var watchUrl = p4kFixUrl(raw).replace(/&amp;/g, '&');
  var html = String(C.get(watchUrl, G.req).text() || '');
  var direct = [];
  var other = [];
  var seen = {};
  var pd = p4kReadPlayer(html);
  if (pd) {
    if (pd.m3u8) p4kPushServer(direct, other, seen, 'Server 1 (HLS)', pd.m3u8);
    if (pd.embed) p4kPushServer(direct, other, seen, 'Server 1', pd.embed);
  }

  // Collect all other server buttons for the same episode (?sv=N&tap=...)
  var tapM = /[?&]tap=([^&#]+)/i.exec(watchUrl);
  var curTap = tapM ? tapM[1].toLowerCase() : '';
  var doc = Html.parse(html, watchUrl);
  var svEls = doc.select("a[href*='sv=']");
  var svUrls = {};
  var svList = [];
  var i;
  for (i = 0; i < svEls.size(); i++) {
    var a = svEls.get(i);
    var href = String(a.attr('href') || '').replace(/&amp;/g, '&').trim();
    if (!href || href.indexOf('thu-tu=') !== -1) continue;
    var sm = /[?&]sv=(\d+)/i.exec(href);
    if (!sm) continue;
    var tm = /[?&]tap=([^&#]+)/i.exec(href);
    if (curTap && tm && tm[1].toLowerCase() !== curTap) continue;
    var label = String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (!label || /tập tiếp|tập trước|tập\s+\d+|sắp xếp/i.test(label)) continue;
    var svKey = sm[1];
    if (svKey === '1' && pd) continue;
    if (svUrls[svKey]) continue;
    svUrls[svKey] = 1;
    svList.push({ label: label.replace(/\s+\d+$/, '').trim() || ('Server ' + svKey), url: p4kFixUrl(href) });
  }

  for (i = 0; i < svList.length && i < 4; i++) {
    try {
      var sHtml = String(C.get(svList[i].url, G.req).text() || '');
      var spd = p4kReadPlayer(sHtml);
      if (spd) {
        if (spd.m3u8) p4kPushServer(direct, other, seen, svList[i].label + ' (HLS)', spd.m3u8);
        if (spd.embed) p4kPushServer(direct, other, seen, svList[i].label, spd.embed);
      }
    } catch (e) {}
  }

  var out = direct.concat(other);

  // Add matching public repo servers (KKPhim, AnimeAPI, VSMOV) as fallback / extra direct HLS
  try {
    var slugM = /\/xem-phim\/([^\/?#]+)/i.exec(watchUrl);
    var names = [];
    var opt = {};
    var epNum = 'Full';
    var epm = /tap-(\d+)/i.exec(curTap);
    if (epm) epNum = parseInt(epm[1], 10);
    if (slugM) {
      var dDoc = C.html(BASE_URL + '/phim/' + slugM[1], G.req);
      var h1 = dDoc.select('h1.of-dtitle2, h1').first();
      if (h1) names.push(String(h1.text() || '').trim());
      var orig = dDoc.select('.of-dorig').first();
      if (orig) names.push(String(orig.text() || '').trim());
      opt.year = PUB.pageYear(dDoc);
      var ym = /-((?:19|20)\d\d)$/.exec(slugM[1]);
      if (!opt.year && ym) opt.year = PUB.year(ym[1]);
      var gEls = dDoc.select("a[href*='/the-loai/']");
      for (i = 0; i < gEls.size(); i++) {
        if (/hoạt hình|anime/i.test(String(gEls.get(i).text() || ''))) {
          opt.anime = true;
          break;
        }
      }
    }
    if (names.length) PUB.add(out, names, epNum, [], opt);
  } catch (e2) {}

  if (!out.length) return Response.error('Phim4K: tập này chưa có server phát.');
  return Response.success(out);
}
