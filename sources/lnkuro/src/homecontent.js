load("config.js");

function execute(input, page) {
    var p = parseInt(page, 10) || 1;
    var sort = (input === "views_all" || input === "alphabet" || input === "views_day" || input === "views_week" || input === "views_month") ? input : "updated";
    var data = fetchNovelsAjax({ page: p, per_page: 12, sort: sort });
    if (!data) return Response.error(getLoadError("Không tải được danh sách truyện"));
    if (!data.success || !data.data || !data.data.html) return Response.success([]);

    var doc = Html.parse("<div>" + data.data.html + "</div>", BASE_URL);
    var items = parseCards(doc);
    if (items.length === 0) return Response.success([]);

    var pagerHtml = data.data.pagination || "";
    var hasNext = pagerHtml.indexOf("data-page=\"" + (p + 1) + "\"") !== -1
        || pagerHtml.indexOf("data-page='" + (p + 1) + "'") !== -1
        || pagerHtml.indexOf("next page-numbers") !== -1;

    if (hasNext) return Response.success(items, String(p + 1));
    return Response.success(items);
}
