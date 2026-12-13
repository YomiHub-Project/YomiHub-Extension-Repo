load("config.js");

function execute(keyword, page) {
    var p = parseInt(page, 10) || 1;
    var res = searchNovelsJson(keyword, p);
    if (!res.items.length && LAST_LOAD_ERROR) return Response.error(LAST_LOAD_ERROR);
    return Response.success(res.items, res.next);
}
