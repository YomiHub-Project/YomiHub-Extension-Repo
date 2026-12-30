function execute() {
    return Response.success([
        { title: "全部", input: "", script: "gen.js" },
        { title: "免费", input: "is_vip=0", script: "gen.js" },
        { title: "已完结", input: "is_over=1", script: "gen.js" },
        { title: "连载中", input: "is_over=0", script: "gen.js" },
        { title: "50万以上", input: "words=3", script: "gen.js" }
    ]);
}
