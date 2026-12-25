load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var res = X.browse(input, page);
  var key = String(input || '');
  var tpl = (G.tabs && G.tabs[key]) || key;
  if (res && res.code === 0 && tpl.indexOf('{p}') < 0 && !C.isUrl(key)) {
    return Response.success(res.data || [], '');
  }
  return res;
}
