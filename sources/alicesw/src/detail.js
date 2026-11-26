load("config.js");

function execute(url) {
    let m = String(url || "").match(/\/(?:books|novel)\/(\d+)/);
    if (!m) return null;

    let byNo = fetchJson("/api/v1/books/by-no/" + m[1]);
    let bookId = byNo && byNo.data && byNo.data.id;
    if (!bookId) return null;

    let res = fetchJson("/api/v1/books/" + bookId);
    let b = res && res.data;
    if (!b || !b.title) return null;

    let genres = [];
    if (b.category && b.category.id && b.category.name) {
        genres.push({
            title: b.category.name,
            input: "/api/v1/books?category_id=" + b.category.id + "&sort_by=last_chapter_at&sort_order=desc",
            script: "gen.js"
        });
    }
    if (b.tags && b.tags.length) {
        for (let i = 0; i < b.tags.length; i++) {
            let t = b.tags[i];
            if (!t || !t.name) continue;
            genres.push({
                title: t.name,
                input: "/api/v1/books?tag=" + encodeURIComponent(t.name) + "&sort_by=last_chapter_at&sort_order=desc",
                script: "gen.js"
            });
        }
    }

    let author = (b.author && b.author.pen_name) ? String(b.author.pen_name).trim() : "";
    let ongoing = b.status !== "completed";
    let detailLines = [];
    if (author) detailLines.push("作者: " + author);
    if (b.category && b.category.name) detailLines.push("分类: " + b.category.name);
    if (b.word_count) detailLines.push("字数: " + (Math.round(b.word_count / 1000) / 10) + "万字");
    if (b.chapter_count) detailLines.push("章节: " + b.chapter_count + "章");
    detailLines.push("状态: " + (ongoing ? "连载中" : "已完结"));

    return Response.success({
        name: String(b.title).trim(),
        cover: b.cover_url ? absoluteUrl(b.cover_url) : "",
        author: author,
        description: b.synopsis ? String(b.synopsis).replace(/\r?\n/g, "<br>").trim() : "",
        detail: detailLines.join("<br>"),
        genres: genres,
        ongoing: ongoing,
        host: BASE_URL
    });
}
