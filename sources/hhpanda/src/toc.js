load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.4: trang xếp tập mới nhất trước và lặp lại theo từng server (#listsv-1, #listsv-2…). Mỗi tập giữ một link (server đầu), tập 1 đứng đầu.
function execute(url) {
  var els = C.html(url, G.req).select('.halim-list-eps a'), num = [], other = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i), h = a.attr('href'), name = String(a.text() || a.attr('title') || '').trim();
    if (!h || !name || seen[name]) continue;
    seen[name] = 1;
    var m = /(\d+(?:\.\d+)?)/.exec(name), it = { name: name, url: X.rel(h, url), host: BASE_URL };
    if (m) { it.no = parseFloat(m[1]); it.at = i; num.push(it); } else other.push(it);
  }
  num.sort(function (x, y) { return x.no - y.no || y.at - x.at; });
  var list = num.concat(other).map(function (x) { return { name: x.name, url: x.url, host: x.host }; });
  return list.length ? Response.success(list) : X.toc(url);
}
