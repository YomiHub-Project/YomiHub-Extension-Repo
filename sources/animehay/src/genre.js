load('config.js');
load('lib_common.js');
load('lib_generic.js');

// Thể loại và năm phát hành: đọc từ menu của trang.
function execute() {
  var els = C.html(BASE_URL + '/').select('a[href*="/the-loai/"], a[href*="/nam-phat-hanh/"]');
  var out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var m = /\/(the-loai|nam-phat-hanh)\/([a-z0-9-]+)\/?$/.exec(els.get(i).attr('href') || '');
    var title = String(els.get(i).text() || '').replace(/\s+/g, ' ').trim();
    if (!m || !title || seen[m[0]]) continue;
    seen[m[0]] = 1;
    out.push({ title: /^\d{4}$/.test(title) ? 'Năm ' + title : title, input: '/' + m[1] + '/' + m[2], script: 'browse.js' });
  }
  return Response.success(out);
}
