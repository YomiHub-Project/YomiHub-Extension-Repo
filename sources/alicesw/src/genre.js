load("config.js");

function execute() {
    let json = fetchJson("/api/v1/categories");
    let genres = [];
    let list = (json && json.data) ? json.data : [];
    for (let i = 0; i < list.length; i++) {
        let c = list[i];
        if (!c || !c.id || !c.name) continue;
        genres.push({
            title: String(c.name).trim(),
            input: "/api/v1/books?category_id=" + c.id + "&sort_by=last_chapter_at&sort_order=desc",
            script: "gen.js"
        });
    }
    return Response.success(genres);
}
