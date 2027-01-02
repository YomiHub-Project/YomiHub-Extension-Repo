load('config.js');
load('lib_common.js');

function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "/api/stories/?limit=20", script: "gen.js" },
    { title: "Truyện Hot", input: "/api/stories/hot", script: "gen.js" },
    { title: "Bảng xếp hạng", input: "/api/stories/ranking", script: "gen.js" }
  ]);
}
