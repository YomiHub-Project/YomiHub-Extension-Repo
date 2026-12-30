load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.5: trang đầu "内容简介" chỉ có tên truyện (8 ký tự), phần giới thiệu đã nằm ở trang chi tiết.
function execute(url) {
  var res = X.toc(url);
  if (res.data && res.data.length > 1 && /^\s*内容简介\s*$/.test(res.data[0].name)) res.data.shift();
  return res;
}
