load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(input, page) {
  var p = C.page(page);
  if (p > 1) return Response.success([], null);
  var res = X.browse(input, page);
  if (res) res.data2 = null;
  return res;
}
