load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var doc = C.html(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36" } });
  var el = doc.select("#article-static-content article").first() || doc.select("#article-static-content").first();
  if (!el) return Response.error("Chương trả phí — cần đăng nhập tài khoản Douban tại " + BASE_URL);
  var html = el.html() || "";
  var txt = el.text() || "";
  if (!txt.trim()) return Response.error("Chương trả phí — cần đăng nhập tài khoản Douban tại " + BASE_URL);
  if (!/<p[\s>]|<br/i.test(html)) {
    return Response.success(txt.trim().replace(/\r?\n/g, "<br>"), doc.select("#article-static-content h1, h1").text().trim());
  }
  return Response.success(C.cleanContent(el), doc.select("#article-static-content h1, h1").text().trim());
}
