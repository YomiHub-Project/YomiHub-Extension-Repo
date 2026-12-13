load('config.js');
load('lib_common.js');

function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "/", script: "gen.js" },
    { title: "Truyện Mới", input: "/truyen-moi/", script: "gen.js" },
    { title: "Top Qidian", input: "/top-qidian/", script: "gen.js" },
    { title: "Huyền Huyễn - Tiên Hiệp", input: "/the-loai/huyen-huyen-tien-hiep/", script: "gen.js" },
    { title: "Đô Thị", input: "/do-thi/", script: "gen.js" }
  ]);
}
