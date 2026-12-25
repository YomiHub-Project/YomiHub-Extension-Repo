load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var pageUrl = C.fix(url);
  var res = C.check(C.get(pageUrl, G.req), pageUrl);
  var html = res.text() || '';
  var sLinks = [], seen = {};
  var re = /href=["'](https?:\/\/[^"']+\/s\/[a-f0-9]+\/\d+-\d+)["']/gi, m;
  while ((m = re.exec(html))) {
    if (!seen[m[1]]) {
      seen[m[1]] = 1;
      sLinks.push(m[1]);
    }
  }
  if (!sLinks.length) return Response.error('Không tìm thấy trang ảnh trong gallery E-Hentai.');
  var imgs = [];
  for (var i = 0; i < sLinks.length; i++) {
    var sr = C.get(sLinks[i], { headers: { 'Referer': pageUrl } });
    if (!sr || !sr.ok) continue;
    var st = sr.text() || '';
    var im = /<img[^>]+id=["']img["'][^>]+src=["']([^"']+)["']/i.exec(st) || /<img[^>]+src=["']([^"']+)["'][^>]+id=["']img["']/i.exec(st);
    if (im && im[1]) {
      var u = im[1].replace(/&amp;/g, '&');
      if (!/ehgt\.org\/g\/|509\.gif|mr\.gif/i.test(u)) imgs.push(u);
    }
  }
  if (!imgs.length) return Response.error('Không tải được ảnh trang từ E-Hentai.');
  return Response.success(imgs);
}
