load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var u = normZqyUrl(url);
  var m = /[?&](?:id|aid)=(\d+)/.exec(u);
  var tocUrl = m ? (BASE_URL + '/modules/article/reader.php?aid=' + m[1]) : u;
  var doc = C.html(tocUrl, G.req);
  var els = doc.select('ul.section_list li a');
  var list = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = normZqyUrl(a.attr('href'));
    var name = String(a.text() || '').trim();
    if (!href || !name || seen[href]) continue;
    seen[href] = 1;
    list.push({ name: name, url: href, host: BASE_URL });
  }
  return Response.success(list);
}
