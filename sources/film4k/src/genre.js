load('config.js');
load('lib_common.js');
function execute() {
  return Response.success((f4Api('genres').genres || []).filter(function (g) { return g && g.name; }).map(function (g) {
    return { title: g.name, input: 'genre=' + encodeURIComponent(g.name), script: 'browse.js' };
  }));
}
