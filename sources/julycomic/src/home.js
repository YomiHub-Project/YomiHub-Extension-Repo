load("config.js");
function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "/stories?type=comic", script: "browse.js" },
    { title: "Truyện mới", input: "/stories/new?type=comic", script: "browse.js" },
    { title: "Hoàn thành", input: "/stories/completed?type=comic", script: "browse.js" }
  ]);
}
