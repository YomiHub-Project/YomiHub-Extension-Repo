load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Mỗi nút máy chủ trên trang (data-server-id) là một lựa chọn; track.js đọc số máy chủ sau "#sv=".
function execute(url) {
  url = svUrl(url).replace(/#.*$/, '');
  var body = '', re = /data-server-id=["']?(\d+)/gi, m, out = [], seen = {};
  try { body = String(C.get(url, G.req).text() || ''); } catch (e) { }
  while ((m = re.exec(body))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push({ title: 'Server ' + (out.length + 1), data: url + '#sv=' + m[1] });
  }
  return out.length ? Response.success(out) : X.servers(url);
}
