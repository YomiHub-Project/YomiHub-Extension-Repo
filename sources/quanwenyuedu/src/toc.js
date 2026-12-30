load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var base = String(url || '').replace(/[?#].*$/, '');
  if (!/xiaoshuo\.html$/i.test(base)) {
    base = base.replace(/\/+$/, '') + '/xiaoshuo.html';
  }
  return X.toc(base);
}
