load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var r = X.genre();
  r.data = (r.data || []).filter(function (g) { return true; });
  r.data.forEach(function (g) { g.input += '[page/{p}/]'; g.script = 'browse.js'; });
  return r;
}
