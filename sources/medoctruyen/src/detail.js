load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var page = MEDOC.story(url);
  if (!page) return Response.error('URL truyện Mê Đọc Truyện không hợp lệ');
  var res = X.detail(page);
  if (page !== url) { try { res.data.link = page; } catch (e) { } }
  return res;
}
