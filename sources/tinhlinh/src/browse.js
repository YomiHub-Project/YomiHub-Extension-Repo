load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(input, page) {
  var p = C.page(page);
  var pat = (G.tabs && G.tabs[input]) || input || '/';
  var isHome = pat === '/' || pat === '/[?page={p}]' || pat === BASE_URL || pat === BASE_URL + '/';
  if (isHome && p > 1) return Response.success([], null);
  var res = X.browse(input, page);
  if (isHome && res) res.data2 = null;
  if (res && Array.isArray(res.data)) {
    for (var i = 0; i < res.data.length; i++) {
      if (res.data[i] && res.data[i].cover) {
        res.data[i].cover = String(res.data[i].cover).replace(/^https?:\/\/[^\/]+(?=https?:\/\/)/i, '');
      }
    }
  }
  return res;
}
