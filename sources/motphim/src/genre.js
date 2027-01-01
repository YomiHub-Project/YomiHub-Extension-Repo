load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var r = X.genre();
  r.data.forEach(function (g) { g.input += MC1 ? '[/page/{p}]' : '[?page={p}]'; g.script = 'browse.js'; });
  return r;
}
