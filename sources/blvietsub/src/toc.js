load('config.js');
load('lib_common.js');
load('lib_generic.js');

function blParseEpisodes(html) {
  var unesc = String(html || '').replace(/\\"/g, '"');
  var re = /\{"id":(\d+),"name":"([^"]+)","server":"([^"]+)","slug":"([^"]+)"[^}]*\}/g;
  var m, byEp = {}, order = [];
  while ((m = re.exec(unesc))) {
    var objStr = m[0];
    var provM = /"server_provider":"([^"]+)"/.exec(objStr);
    var prov = provM ? provM[1] : '';
    var epKey = m[4] || m[2];
    if (!byEp[epKey]) {
      byEp[epKey] = { id: m[1], name: m[2], slug: m[4], provider: prov };
      order.push(epKey);
    } else if (prov === 'ssplay' && byEp[epKey].provider !== 'ssplay') {
      byEp[epKey] = { id: m[1], name: m[2], slug: m[4], provider: prov };
    }
  }
  var list = [];
  for (var i = 0; i < order.length; i++) list.push(byEp[order[i]]);
  list.sort(function (a, b) {
    var na = parseFloat(a.name), nb = parseFloat(b.name);
    if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
    return String(a.name).localeCompare(String(b.name));
  });
  return list;
}

function execute(url) {
  var m = /\/phim\/([^/?#]+)/.exec(String(url || ''));
  var slug = m ? m[1] : '';
  var res = C.get(url, G.req);
  var html = res ? (res.text() || '') : '';
  var eps = blParseEpisodes(html);
  if (!eps.length && slug) {
    var wRes = C.get(BASE_URL + '/xem-phim/' + slug, G.req);
    var wHtml = wRes ? (wRes.text() || '') : '';
    eps = blParseEpisodes(wHtml);
  }
  if (eps.length && slug) {
    return Response.success(eps.map(function (e) {
      var label = /^\d+$/.test(e.name) ? ('Tập ' + e.name) : e.name;
      return { name: label, url: BASE_URL + '/xem-phim/' + slug + '.' + e.id, host: BASE_URL };
    }));
  }
  if (slug) {
    return Response.success([{ name: 'Xem phim', url: BASE_URL + '/xem-phim/' + slug, host: BASE_URL }]);
  }
  return X.toc(url);
}
