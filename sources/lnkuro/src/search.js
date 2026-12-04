load("config.js");

function execute(keyword, page) {
    var p = parseInt(page, 10) || 1;
    var data = searchAjax(keyword, p);
    if (!data) return Response.error(getLoadError("Không tải được tìm kiếm"));
    if (!data.success || !data.data || !data.data.html) return Response.success([], null);

    var doc = Html.parse("<div>" + data.data.html + "</div>", BASE_URL);
    var items = parseCards(doc);
    if (items.length === 0) return Response.success([], null);

    var pagerHtml = data.data.pagination || "";
    var hasNext = pagerHtml.indexOf("data-page=\"" + (p + 1) + "\"") !== -1
        || pagerHtml.indexOf("data-page='" + (p + 1) + "'") !== -1
        || pagerHtml.indexOf("next page-numbers") !== -1;
    return Response.success(items, hasNext ? String(p + 1) : null);
}
