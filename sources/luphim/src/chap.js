load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.5: nhiều phim không trả luồng ở máy chủ LuPhim, nên thêm máy chủ từ thư mục phim công khai (đúng phim, đúng tập).
function execute(url) {
  var out = [], m = /\/xem-phim\/([^\/?#]+)(?:\/([^\/?#]+))?/.exec(url);
  if (m) {
    try {
      var doc = C.html(BASE_URL + '/phim/' + m[1]), h = doc.select('h1').first(), all = [];
      var names = String(h ? h.text() : '').replace(/^Phim\s+/, '').replace(/\s+-\s+LuPhim\s*$/i, '').split(/\s+-\s+/);
      var els = C.html(url).select('div.de-eps a');
      for (var i = 0; i < els.size(); i++) all.push(els.get(i).text());
      var opt = PUB.span(all);
      opt.year = PUB.pageYear(doc);
      out = PUB.servers(names, m[2] || 'Full', opt);
    } catch (e) {}
  }
  out.push({ title: 'LuPhim', data: url });
  return Response.success(out);
}
