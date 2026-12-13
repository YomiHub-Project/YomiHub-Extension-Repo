load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = C.fix(url);
  var doc = C.html(u, G.req);
  var html = doc.html();
  var m = /src=["']([^"']*\/files\/book\/scripts\/[^"']+\/catalog\.js)["']/i.exec(html);
  var slug = '';
  if (!m) {
    var wrap = doc.select('#artWrap').first();
    slug = wrap ? (wrap.attr('data-burl') || '') : '';
    if (!slug) {
      var bm = /\/book\/([^/.]+)\.html/i.exec(u);
      if (bm) slug = bm[1];
    }
  }
  var catUrl = m ? C.fix(m[1]) : (slug ? BASE_URL + '/files/book/scripts/' + slug + '/catalog.js' : '');
  if (!catUrl) return Response.success([]);
  var r = C.check(C.get(catUrl, G.req), catUrl);
  var raw = String(r.text() || '');
  var start = raw.indexOf('{');
  if (start < 0) return Response.success([]);
  var data = JSON.parse(raw.slice(start).replace(/;\s*$/, ''));
  var curl = data.customer_url || slug;
  var out = [];
  (data.bookVolumeList || []).forEach(function (vol) {
    (vol.bookChapterList || []).forEach(function (ch) {
      if (ch && ch.id != null) {
        out.push({
          name: ch.chapter_name || ('Chương ' + ch.id),
          url: BASE_URL + '/read/' + curl + '/' + ch.id + '.html',
          host: BASE_URL
        });
      }
    });
  });
  return Response.success(out);
}
