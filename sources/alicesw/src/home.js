function execute() {
    return Response.success([
        { title: "最新连载", input: "/api/v1/books?sort_by=last_chapter_at&sort_order=desc", script: "gen.js" },
        { title: "热门小说", input: "/api/v1/books?sort_by=views_count&sort_order=desc", script: "gen.js" },
        { title: "高收藏榜", input: "/api/v1/books?sort_by=favorites_count&sort_order=desc", script: "gen.js" },
        { title: "已完结", input: "/api/v1/books?status=completed&sort_by=last_chapter_at&sort_order=desc", script: "gen.js" },
        { title: "最新入库", input: "/api/v1/books?sort_by=created_at&sort_order=desc", script: "gen.js" }
    ]);
}
