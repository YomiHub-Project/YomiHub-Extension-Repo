load('config.js');
load('bili.js');

function execute(url) {
  var u = String(url || '');
  if (u.indexOf('/video/') !== -1) {
    var aid = BILI.id(u);
    if (!aid) return Response.error('Không tìm thấy video');
    return Response.success([{ title: 'Bilibili Server', data: 'aid:' + aid }]);
  }
  var epId = BILI.epId(u);
  if (!epId) return Response.error('Không tìm thấy tập phim');
  return Response.success([{ title: 'Bilibili Server', data: epId }]);
}
