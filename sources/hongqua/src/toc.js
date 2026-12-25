load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.4: trang chi tiết chỉ in vài liên kết tập; mã của mọi tập công khai nằm trong "vid_list".
function execute(url) {
  var sid = (/series_id=(\d+)/.exec(url) || [])[1] || '';
  var m = /\\?"vid_list\\?"\s*:\s*\[([^\]]*)\]/.exec(C.get(url, G.req).text() || '');
  var ids = m ? (m[1].match(/v[01][A-Za-z0-9_-]{15,}/g) || []) : [], out = [], seen = {};
  for (var i = 0; i < ids.length; i++) {
    if (seen[ids[i]]) continue;
    seen[ids[i]] = 1;
    out.push({ name: '第' + (out.length + 1) + '集', url: BASE_URL + '/player/' + sid + '/' + ids[i] });
  }
  return out.length ? Response.success(out) : X.toc(url);
}
