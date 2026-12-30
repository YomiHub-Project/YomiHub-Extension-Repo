load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.6: máy chủ của trang, rồi cùng tập ở các kho phim công khai
function execute(url) {
  var r = X.servers(url), out = (r && r.code === 0 && r.data) || [], u = String(url).replace(/[?#].*$/, '');
  try {
    var film = u.replace(/\/(?:tap-)?[\w-]+\/?$/, '/'), m = /\/(?:tap-)?([\w-]+)\/?$/.exec(u);
    if (film.replace(/^https?:\/\/[^\/]+\/?/, '').length < 2) { film = u; m = null; }
    var doc = C.html(film, G.req), h = doc.select('h1'), names = [], all = [], i;
    for (i = 0; i < h.size() && i < 3; i++) names.push(h.get(i).text().replace(/\s+-\s+XemPhimGi\s*$/i, '').replace(/^Phim\s+/, '').replace(/\s*(?:Vietsub|Thuyết Minh)?\s*\[[^\]]*\]\s*$/i, '').trim());
    // "Trục Ngọc Pursuit Of Jade" cạnh "Trục Ngọc": phần còn lại là tên gốc
    if (names[1] && names[0].indexOf(names[1] + ' ') === 0) names[0] = names[0].slice(names[1].length + 1);
    var els = doc.select(G.ch_list);
    for (i = 0; i < els.size(); i++) all.push(els.get(i).text());
    PUB.add(out, names, m ? 'tap ' + m[1] : 'Full', all);
  } catch (e) {}
  return out.length ? Response.success(out) : r;
}
