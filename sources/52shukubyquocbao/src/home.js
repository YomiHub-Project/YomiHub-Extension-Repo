load('config.js');

function execute() {
    return Response.success([
        { title: "言情小说", input: BASE_URL + "/yanqing/", script: "gen.js" },
        { title: "综漫同人", input: BASE_URL + "/bl/", script: "gen.js" },
        { title: "GL百合", input: BASE_URL + "/gl/", script: "gen.js" },
        { title: "现代都市_男频", input: BASE_URL + "/xiandai/", script: "gen.js" },
        { title: "武侠玄幻_男频", input: BASE_URL + "/wuxia/", script: "gen.js" }
    ]);
}
