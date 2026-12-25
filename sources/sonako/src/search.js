load('config.js');
load('lib_common.js');
function execute(key, page) {
  var p = C.page(page);
  var r = SN.api('action=query&list=search&srnamespace=0&srlimit=30&sroffset=' + (p - 1) * 30 + '&srsearch=' + C.enc(key));
  return Response.success(SN.items(r.query.search.map(function (s) { return SN.series(s.title); })), C.next(!!r['continue'], p));
}
