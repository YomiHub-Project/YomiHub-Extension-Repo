load("config.js");

function execute(url, page) {
    let p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;

    url = String(url || "/api/v1/books?sort_by=last_chapter_at&sort_order=desc").trim();
    if (url.indexOf("/api/v1/") === -1) {
        let cat = url.match(/[?&]category=(\d+)/);
        let tag = url.match(/[?&]tag=([^&]+)/);
        url = "/api/v1/books?sort_by=last_chapter_at&sort_order=desc"
            + (cat ? "&category_id=" + cat[1] : "")
            + (tag ? "&tag=" + tag[1] : "");
    }

    let apiUrl = url + (url.indexOf("?") !== -1 ? "&" : "?") + "page=" + p;
    let json = fetchJson(apiUrl);
    if (!json || !json.data) return Response.success([], "");

    let data = mapBooks(json.data.books || []);
    let totalPages = parseInt(json.data.total_pages || "1", 10);
    let next = (data.length > 0 && p < totalPages) ? String(p + 1) : "";
    return Response.success(data, next);
}
