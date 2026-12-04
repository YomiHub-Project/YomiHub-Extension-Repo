load('config.js');
load('lib_common.js');
load('lib_madara.js');
function execute(url) {
  var doc = C.html(url);
  var el = doc.select('#chapter-reading-content, #reading-content, .reading-content-box').first();
  if (el) {
    var title = C.text(doc, ['.xt-read-chap-title', 'h1']);
    return Response.success(C.cleanContent(el), title);
  }
  return M.text(url);
}
