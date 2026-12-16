load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.toc(url);
  for (var i = 0; i < 3 && (!res || res.code !== 0 || !res.data || !res.data.length); i++) {
    sleep(300);
    res = X.toc(url);
  }
  return res;
}
