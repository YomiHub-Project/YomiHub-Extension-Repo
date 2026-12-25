load('config.js');
load('lib_common.js');
load('lib_generic.js');

// Trang phim có dữ liệu "episodes":[{"id","server","name","slug","type"}] cho mọi tập, mọi server.
function execute(url) {
  var page = url.replace(/[?#].*$/, ''), t = String(C.get(page).text() || '').replace(/\\"/g, '"');
  var re = /\{"id":(\d+),"movie_id":\d+,"server":"([^"]*)","name":"([^"]*)","slug":"([^"]*)"/g, m, out = [], seen = {};
  while ((m = re.exec(t))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push({ name: '[' + m[2] + '] ' + m[3], url: page.replace(/\/+$/, '') + '/' + m[4] + '#' + m[1], sv: m[2] });
  }
  // xếp theo server (trang trộn các server theo từng tập)
  var order = [], by = {}, list = [];
  out.forEach(function (x) { if (!by[x.sv]) { by[x.sv] = []; order.push(x.sv); } by[x.sv].push({ name: x.name, url: x.url }); });
  order.forEach(function (s) { list = list.concat(by[s]); });
  return list.length ? Response.success(list) : Response.error('Phimmoi: phim này chưa có tập nào.');
}
