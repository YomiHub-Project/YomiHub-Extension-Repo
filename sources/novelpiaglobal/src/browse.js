load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(input, page) {
  var p = C.page(page);
  var pat = (G.tabs && G.tabs[input]) || input || '/ranking';
  var isRank = /^https?:\/\/[^\/]+\/ranking\/?(?:[?#]|$)|^\/ranking\/?(?:[?#]|$)/i.test(pat);
  if (isRank && p > 1) return Response.success([], null);
  var res = X.browse(input, page);
  if (isRank && res) res.data2 = null;
  return res;
}
