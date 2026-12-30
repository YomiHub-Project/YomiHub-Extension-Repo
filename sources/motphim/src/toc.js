load('config.js');
load('lib_common.js');
load('lib_generic.js');
// Mỗi máy chủ lặp lại danh sách tập: giữ một link cho mỗi tập, các máy chủ khác nằm trong chap.js.
function execute(url) {
  var res = X.toc(mpMovie(url)), seen = {};
  res.data = res.data.filter(function (e) {
    var k = mpEp(e.url);
    e.url = String(e.url).replace(/\?.*$/, '');
    if (!k) return true;
    return seen[k] ? false : (seen[k] = true);
  });
  return res;
}
