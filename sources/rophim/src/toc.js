load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.4: mỗi nhóm máy chủ (rp-ep-panel) lặp lại đủ danh sách tập; chỉ giữ một link cho mỗi số tập, ưu tiên nhóm đầu
// vì nhóm sau (NguonC) chỉ có trình phát nhúng. Các máy chủ khác nằm trong trang xem (chap.js).
function execute(url) {
  var res = X.toc(rpMovie(url));
  try {
    var seen = {};
    res.data = res.data.filter(function (e) {
      var no = rpEpNo(e.name) || rpEpNo(String(e.url).replace(/[?#].*$/, ''));
      if (!no) return true;
      if (seen[no]) return false;
      return (seen[no] = true);
    });
  } catch (e) { }
  return res;
}
