load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var doc = C.html(BASE_URL + '/truyen/the-loai/tien-hiep', G.req);
  var out = [], seen = {};
  doc.select("a[href*='/truyen/the-loai/']").forEach(function (a) {
    var raw = String(a.attr('href') || '');
    if (raw.indexOf('?') >= 0) return;
    var href = C.fix(raw).replace(/\/+$/, '');
    if (!href || seen[href]) return;
    if (!/\/truyen\/the-loai\/[a-z0-9-]+$/i.test(href)) return;
    if (/\/(?:tat-ca|truyen-full|hoan-thanh)$/i.test(href)) return;
    var title = String(a.text() || '').replace(/\s+/g, ' ').trim();
    title = title.replace(/\s*\(\d+\)\s*$/, '').replace(/\s*\d+$/, '').trim();
    if (!title || title.length > 40 || /^(thể loại|tất cả|xem thêm)$/i.test(title)) return;
    seen[href] = 1;
    out.push({ title: title, input: href, script: 'browse.js' });
  });
  return Response.success(out);
}
