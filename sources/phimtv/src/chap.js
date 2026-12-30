load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.6: máy chủ của trang, rồi cùng tập ở các kho phim công khai
function execute(url) {
  var r = X.servers(url), out = (r && r.code === 0 && r.data) || [];
  try {
    var m = /\/xem-phim\/([^\/?#]+)(?:\/([^\/?#]+))?/.exec(url), doc = C.html(url, G.req), h = doc.select('h1, h2'), names = [], all = [], i;
    for (i = 0; i < h.size() && i < 2; i++) names.push(h.get(i).text().replace(/\s+-\s+(?:Tập\s*\S+|Full)\s*$/i, '').trim());
    var els = doc.select('a[href*="/xem-phim/' + m[1] + '/"]');
    for (i = 0; i < els.size(); i++) all.push(els.get(i).attr('href').split('/').pop());
    PUB.add(out, names, m[2] || 'Full', all);
  } catch (e) {}
  // "Server Gốc" quay mãi trong trình phát của ứng dụng (thử trên Note 9), nên để cuối làm dự phòng
  var last = out.filter(function (s) { return /gốc/i.test(s.title); });
  out = out.filter(function (s) { return !/gốc/i.test(s.title); }).concat(last);
  return out.length ? Response.success(out) : r;
}
