load("config.js");

function execute() {
    var tabs = [
        { title: "Mới cập nhật", input: "updated", script: "homecontent.js" },
        { title: "Top View", input: "views_all", script: "homecontent.js" },
        { title: "Tên A-Z", input: "alphabet", script: "homecontent.js" }
    ];
    return Response.success(tabs);
}