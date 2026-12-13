load("config.js");

function execute(input, page) {
    var p = parseInt(page, 10) || 1;
    var sort = (input === "views_all" || input === "alphabet" || input === "updated") ? input : "updated";
    var res = fetchNovelsList(sort, p);
    if (!res.items.length && LAST_LOAD_ERROR) return Response.error(LAST_LOAD_ERROR);
    return Response.success(res.items, res.next);
}
