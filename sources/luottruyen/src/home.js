load("config.js");

function execute() {
    if (isNetSite()) {
        return Response.success([
            { title: "Truyện Hot",      input: BASE_URL + "/truyen-hot/",  script: "gen.js" },
            { title: "Mới Cập Nhật",    input: BASE_URL + "/truyen-moi/",  script: "gen.js" },
            { title: "Truyện Full",     input: BASE_URL + "/truyen-full/", script: "gen.js" }
        ]);
    }
    return Response.success([
        { title: "Mới Cập Nhật",  input: BASE_URL + "/tim-truyen?status=-1&sort=0",   script: "gen.js" },
        { title: "Truyện Full",   input: BASE_URL + "/tim-truyen?status=2&sort=0",     script: "gen.js" },
        { title: "Yêu Thích",    input: BASE_URL + "/tim-truyen?status=-1&sort=20",    script: "gen.js" },
        { title: "Truyện Mới",   input: BASE_URL + "/tim-truyen?status=-1&sort=15",    script: "gen.js" }
    ]);
}
