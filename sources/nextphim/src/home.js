load('config.js');
load('lib_common.js');

function execute() {
  return Response.success([
    { title: "Phim điểm cao", input: "phim/?sort=diem", script: "browse.js" },
    { title: "Phim mới", input: "phim", script: "browse.js" },
    { title: "Đánh giá phim", input: "danh-gia-phim", script: "browse.js" },
    { title: "Tin tức", input: "tin-tuc", script: "browse.js" }
  ]);
}
