load('config.js');
load('lib_common.js');
load('lib_generic.js');

function cleanText(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

function execute(input, page) {
  var p = C.page(page);
  if (p > 1) return Response.success([], null);
  var url = (G.tabs && G.tabs[input]) ? (BASE_URL + G.tabs[input].replace('[?page={p}]', '')) : C.fix(input);
  var doc = C.html(url, G.req);
  var cards = doc.select('div.glitem');
  if (cards.size() > 0) {
    var out = [], seen = {};
    for (var i = 0; i < cards.size(); i++) {
      var el = cards.get(i);
      var a = el.select('div.info > a.story').first();
      if (!a) continue;
      var link = C.fix(a.attr('href'));
      var name = cleanText(a.text());
      if (!link || !name || seen[link]) continue;
      seen[link] = 1;
      var cover = '';
      var imgA = el.select('a.image').first();
      if (imgA) {
        var st = String(imgA.attr('style') || '');
        var m = /url\(\s*(?:&quot;|['"])?([^'")&]+)/i.exec(st);
        if (m && m[1]) cover = C.fix(String(m[1]).trim());
      }
      var chapA = el.select('div.info > a.chap').first();
      var desc = chapA ? cleanText(chapA.text()) : '';
      out.push({ name: name, link: link, cover: cover, description: desc, host: BASE_URL });
    }
    if (out.length) return Response.success(out, null);
  }
  var res = X.browse(input, page);
  if (res) res.data2 = null;
  return res;
}
