load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var r = X.detail(url);
  if (r && r.data && /nocover\.(?:jpg|png|gif)/i.test(String(r.data.cover || ''))) {
    r.data.cover = '';
  }
  return r;
}
