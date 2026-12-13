load('config.js');
function searchOnce(q, p) {
  var u = BASE_URL + '/so/search.php?q=' + encodeURIComponent(q || '') + (p > 1 ? '&page=' + p : '');
  var res = fetch(u, { headers: { 'Referer': BASE_URL + '/' } });
  if (!res || !res.ok) return { err: 'HTTP ' + (res ? res.status : 0) + ' ' + u, data: [], next: '' };
  var doc = res.html();
  var data = [], seen = {};
  doc.select('.content-wrap article.excerpt, article.excerpt').forEach(function (e) {
    var a = e.select('header h2 a, h2 a').first();
    if (!a) return;
    var link = a.attr('href') || '';
    if (link.indexOf('.html') < 0 || seen[link]) return;
    seen[link] = 1;
    var note = e.select('.note').first();
    data.push({ name: a.text().trim(), link: link, description: note ? note.text().replace(/\s+/g, ' ').trim().slice(0, 160) : '', host: BASE_URL });
  });
  if (!data.length) {
    doc.select('h2 a[href*=".html"], .list a[href*=".html"]').forEach(function (a) {
      var link = a.attr('href') || '', name = a.text().trim();
      if (!name || link.indexOf('.html') < 0 || seen[link]) return;
      seen[link] = 1;
      data.push({ name: name, link: link.indexOf('http') === 0 ? link : BASE_URL + (link.charAt(0) === '/' ? '' : '/') + link, description: '', host: BASE_URL });
    });
  }
  var nx = doc.select('a:contains(下一页), .next-page a').first();
  return { data: data, next: nx && data.length ? String(p + 1) : '' };
}
function execute(key, page) {
  var p = parseInt(page || '1', 10) || 1;
  var q = String(key || '').trim();
  var r = searchOnce(q, p);
  if (r.err) return Response.error(r.err);
  if (!r.data.length && p === 1) {
    var clean = q.replace(/【[^】]*】/g, '').replace(/_[^_]+$/, '').trim();
    if (clean && clean !== q) {
      var r2 = searchOnce(clean, 1);
      if (!r2.err && r2.data.length) return Response.success(r2.data, r2.next);
    }
    if (clean.length > 4) {
      var r3 = searchOnce(clean.slice(0, 4), 1);
      if (!r3.err && r3.data.length) return Response.success(r3.data, r3.next);
    }
  }
  return Response.success(r.data, r.next);
}
