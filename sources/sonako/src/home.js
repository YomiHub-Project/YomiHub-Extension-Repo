load('config.js');
function execute() {
  return Response.success([
    { title: 'Danh sách truyện', input: 'all', script: 'browse.js' },
    { title: 'Mới cập nhật', input: 'recent', script: 'browse.js' },
    { title: 'Đang tiến hành', input: 'cat:Active Projects', script: 'browse.js' },
    { title: 'Hoàn thành', input: 'cat:Hoàn thành', script: 'browse.js' }
  ]);
}
