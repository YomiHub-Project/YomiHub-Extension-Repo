function execute(url, page) {
  var p = parseInt(page || '1', 10) || 1;
  var res = fetch('https://b.faloo.com/y_' + url + '_' + p + '.html');
  if (!res || !res.ok) return Response.error('HTTP ' + (res ? res.status : 0) + ' faloo y_' + url + '_' + p);
  var doc = res.html('gbk');
  var el = doc.select('#BookContent .TwoBox02_02');
  var data = [];
  for (var i = 0; i < el.size(); i++) {
    var e = el.get(i);
    var a = e.select('h1 a').first();
    if (!a) continue;
    var blink = a.attr('href') || '';
    if (blink.indexOf('//') === 0) blink = 'https:' + blink;
    var img = e.select('img').first();
    data.push({
      name: a.text().trim(),
      link: blink,
      cover: img ? (img.attr('data-original') || img.attr('src') || '') : '',
      description: e.select('.TwoBox02_09 a').text(),
      host: 'https://b.faloo.com'
    });
  }
  var next = '';
  var nextEl = doc.select('.pageliste_body span + a').first();
  if (nextEl && data.length) {
    var nh = String(nextEl.attr('href') || '');
    var np = nh.split('_').pop().split('.')[0];
    if (/^\d+$/.test(np) && parseInt(np, 10) > p) next = np;
  }
  return Response.success(data, next);
}
