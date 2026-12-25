load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  var j = C.json(BASE_URL + '/api/category', G.req);
  var rows = (j && j.status === true && Array.isArray(j.result)) ? j.result : [];
  var out = [], seen = {};
  for (var i = 0; i < rows.length; i++) {
    var c = rows[i];
    if (!c || !c.id || !c.name || seen[c.id]) continue;
    seen[c.id] = 1;
    out.push({
      title: String(c.name).trim(),
      input: BASE_URL + '/api/v2/search?categories=' + C.enc(c.id),
      script: 'search.js'
    });
  }
  return Response.success(out);
}
