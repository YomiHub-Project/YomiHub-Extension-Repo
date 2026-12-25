load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(input, page) {
  var p = C.page(page);
  var pat = (G.tabs && G.tabs[input]) || input || '/';
  var isHome = pat === '/' || pat === BASE_URL || pat === BASE_URL + '/';
  if (isHome && p > 1) return Response.success([], null);
  var res = X.browse(input, page);
  if (isHome && res) res.data2 = null;
  return res;
}
