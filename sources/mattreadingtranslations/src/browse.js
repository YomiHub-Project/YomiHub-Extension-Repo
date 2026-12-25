load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(input, page) {
  var inp = String(input || '');
  if (/^status:/i.test(inp)) {
    var status = inp.slice(7).trim().toLowerCase();
    var res = X.browse('/novels/', page);
    if (res && Array.isArray(res.data)) {
      res.data = res.data.filter(function (it) {
        return String(it.name || '').toLowerCase().indexOf('(' + status + ')') >= 0;
      });
    }
    return res;
  }
  return X.browse(input, page);
}
