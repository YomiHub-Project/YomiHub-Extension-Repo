load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var page = pmFilm(url), res = X.detail(page);
  if (page !== url) { try { res.data.link = page; } catch (e) { } }
  return res;
}
