load("config.js");

// gen.js handles home content tabs and browsing pages
function execute(url, page) {
    var p = page ? parseInt(page, 10) : 1;
    if (!p || p < 1) p = 1;

    // On luottruyen.net, appending ?page=1 triggers a 302 redirect back to the base path.
    var fetchUrl = String(url || "").replace(/\/+(?=[?#]|$)/, "");
    if (p > 1) {
        fetchUrl = fetchUrl + (fetchUrl.indexOf("?") >= 0 ? "&page=" : "?page=") + p;
    }

    var res = fetchRetry(fetchUrl);
    if (!res || !res.ok) return Response.success([], null);

    var doc = res.html();
    if (!doc) return Response.success([], null);

    var items = parseItems(doc);
    var next = getNextPage(doc, p);

    return Response.success(items, next);
}
