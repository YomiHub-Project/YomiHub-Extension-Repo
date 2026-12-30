load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute() {
  if (RP_NET) return X.genre();
  return Response.success(RP_GENRES.split('|').map(function (g) { var a = g.split(':'); return { title: a[1], input: BASE_URL + '/' + a[0] + '/', script: 'search.js' }; }));
}
