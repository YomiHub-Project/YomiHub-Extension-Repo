load("config.js");

function execute(key, page) {
    let p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    key = String(key || "").trim();
    if (!key) return Response.success([], "");

    let apiUrl = "/api/v1/books?keyword=" + encodeURIComponent(key) + "&page=" + p;
    let json = fetchJson(apiUrl);
    if (!json || !json.data) return Response.success([], "");

    let data = mapBooks(json.data.books || []);
    let totalPages = parseInt(json.data.total_pages || "1", 10);
    let next = (data.length > 0 && p < totalPages) ? String(p + 1) : "";
    return Response.success(data, next);
}
