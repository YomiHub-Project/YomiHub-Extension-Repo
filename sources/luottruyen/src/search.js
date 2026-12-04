load("config.js");

function execute(keyword, page) {
    if (!keyword || keyword.trim().length === 0) return Response.success([]);
    var p = page ? parseInt(page) : 1;
    var q = encodeURIComponent(keyword.trim());
    var url = isNetSite()
        ? (BASE_URL + "/tim-kiem?s=" + q + (p > 1 ? "&page=" + p : ""))
        : (BASE_URL + "/tim-truyen?keyword=" + q + "&page=" + p);
    var res = fetchRetry(url);
    if (!res || !res.ok) return Response.success([]);
    var doc = res.html();
    if (!doc) return Response.success([]);
    return Response.success(parseItems(doc), getNextPage(doc, p));
}
