function parseWapList(doc) {
  var el = doc.select('ul.novelList > li');
  var data = [];
  var seen = {};
  for (var i = 0; i < el.size(); i++) {
    var e = el.get(i);
    var a = e.select('.bl_r1_tit a, a[href*=".html"]').first();
    if (!a) continue;
    var blink = String(a.attr('href') || '').trim();
    if (!blink || !/\/\d+\.html/i.test(blink)) continue;
    if (blink.indexOf('//') === 0) blink = 'https:' + blink;
    else if (blink.charAt(0) === '/') blink = 'https://wap.faloo.com' + blink;
    blink = blink.replace('//wap.faloo.com/', '//b.faloo.com/');
    if (seen[blink]) continue;
    seen[blink] = true;
    var img = e.select('img.cover, img').first();
    var cover = img ? String(img.attr('data-original') || img.attr('src') || '').trim() : '';
    if (cover.indexOf('//') === 0) cover = 'https:' + cover;
    var descEl = e.select('.bl_r1_into a, .bl_r1_into').first();
    data.push({
      name: (a.attr('title') || a.text() || '').trim(),
      link: blink,
      cover: cover,
      description: descEl ? descEl.text().replace(/\s+/g, ' ').trim() : '',
      host: 'https://b.faloo.com'
    });
  }
  return data;
}

function execute(url, page) {
  var p = parseInt(page || '1', 10) || 1;
  var res = fetch('https://wap.faloo.com/y_' + url + '_' + p + '.html');
  if (!res || !res.ok) return Response.error('HTTP ' + (res ? res.status : 0) + ' faloo y_' + url + '_' + p);
  var doc = res.html('gbk');
  var data = parseWapList(doc);
  if (data.length === 0) {
    // Fallback to desktop selector if needed
    var el = doc.select('#BookContent .TwoBox02_02');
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
  }
  var next = data.length >= 10 ? String(p + 1) : '';
  return Response.success(data, next);
}
