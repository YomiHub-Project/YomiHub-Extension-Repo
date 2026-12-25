load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.detail(url);
  if (r && r.data && r.data.name) {
    r.data.name = String(r.data.name).replace(/txt下载_.*$/i, '').replace(/_久久小说网$/i, '').trim();
  }
  return r;
}
