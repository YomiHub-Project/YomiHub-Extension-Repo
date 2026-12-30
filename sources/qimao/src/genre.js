function execute() {
    // Only real filters actually present on https://www.wtzw.com/shuku.html
    return Response.success([
        { title: "免费", input: "is_vip=0", script: "gen.js" },
        { title: "收费", input: "is_vip=1", script: "gen.js" },
        { title: "已完结", input: "is_over=1", script: "gen.js" },
        { title: "连载中", input: "is_over=0", script: "gen.js" },
        { title: "30万以下", input: "words=1", script: "gen.js" },
        { title: "30万-50万", input: "words=2", script: "gen.js" },
        { title: "50万以上", input: "words=3", script: "gen.js" },
        { title: "3天内更新", input: "update_time=1", script: "gen.js" },
        { title: "7天内更新", input: "update_time=2", script: "gen.js" },
        { title: "30天内更新", input: "update_time=3", script: "gen.js" }
    ]);
}
