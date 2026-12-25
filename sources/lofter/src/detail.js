load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.detail(url);
  if (r && r.data && r.data.author) {
    r.data.author = String(r.data.author).replace(/^作者[：:\s]*/, '').trim();
  }
  return r;
}
