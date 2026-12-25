load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var r = X.genre();
  r.data = (r.data || []).filter(function (g) { return /小说$/.test(g.title); });
  r.data.forEach(function (g) { g.input += '[{p}.html]'; g.script = 'browse.js'; });
  return r;
}
