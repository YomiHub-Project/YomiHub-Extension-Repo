load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var pat = (G.tabs && G.tabs[input]) || input || '/';
  return X.urlList(C.fix(pat), page);
}
