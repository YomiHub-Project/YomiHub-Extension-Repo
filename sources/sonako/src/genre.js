load('config.js');
function execute() {
  var out = [];
  for (var k in SN.genres) out.push({ title: SN.genres[k], input: 'cat:' + k, script: 'browse.js' });
  return Response.success(out);
}
