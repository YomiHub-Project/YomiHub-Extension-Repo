load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  try {
    var r = C.get(url, G.req);
    var html = r ? (r.text() || '') : '';
    var unesc = html.replace(/\\"/g, '"');
    var epM = /"episode":\{[^}]*"link":"([^"]+)"[^}]*\}/.exec(unesc);
    var srvM = epM ? /"server":"([^"]+)"/.exec(epM[0]) : null;
    if (epM && epM[1]) {
      return Response.success([{ title: srvM ? srvM[1] : 'Server chính', data: epM[1] }]);
    }
  } catch (e) {}
  return Response.success([{ title: 'Server chính', data: url }]);
}
