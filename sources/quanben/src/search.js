load('config.js');
load('lib_common.js');
load('lib_generic.js');

function qb64(_str) {
  var staticchars = 'PXhw7UT1B0a9kQDKZsjIASmOezxYG4CHo5Jyfg2b8FLpEvRr3WtVnlqMidu6cN';
  var encodechars = '';
  for (var i = 0; i < _str.length; i++) {
    var ch = _str.charAt(i);
    var num0 = staticchars.indexOf(ch);
    var code = num0 === -1 ? ch : staticchars.charAt((num0 + 3) % 62);
    var num1 = parseInt(Math.random() * 62, 10);
    var num2 = parseInt(Math.random() * 62, 10);
    encodechars += staticchars.charAt(num1) + code + staticchars.charAt(num2);
  }
  return encodechars;
}

function execute(key, page) {
  if (!key) return Response.success([], null);
  if (C.isUrl(key)) return X.search(key, page);
  var kw = String(key).trim();
  var u = BASE_URL + '/?c=book&a=search.json&callback=search&t=' + Date.now() +
    '&keywords=' + C.enc(kw) + '&b=' + encodeURI(qb64(encodeURI(kw)));
  var r = C.check(C.get(u, { headers: { 'Referer': BASE_URL + '/index.php?c=book&a=search' } }), u);
  var raw = String(r.text() || '').trim().replace(/^search\(/, '').replace(/\);?\s*$/, '');
  var data = null;
  try { data = JSON.parse(raw); } catch (e) {}
  if (!data || !data.content) return Response.success([], null);
  var doc = Html.parse(data.content, BASE_URL);
  var els = doc.select('.pic_txt_list');
  var out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var e = els.get(i);
    var a = e.select('h3 a').first();
    if (!a) continue;
    var href = a.attr('href');
    if (!href || seen[href]) continue;
    seen[href] = 1;
    var name = a.text().trim();
    if (!name) continue;
    var cover = C.img(e.select('.pic img').first());
    var author = e.select('.author').text().trim();
    out.push({ name: name, link: C.fix(href), cover: cover, description: author, host: BASE_URL });
  }
  return Response.success(out, null);
}
