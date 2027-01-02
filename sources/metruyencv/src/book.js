load("config.js");

function execute(url, page) {
    var pageUrl = buildFilterUrl(url || BASE_URL, page || "1");
    var response = fetch(pageUrl);
    var err = checkListPageError(response, pageUrl);
    if (err) return Response.error(err);

    var doc = response.html();
    var novels = [];

    extractListItems(doc).forEach(function (item) {
        novels.push(toNovel(item));
    });

    if (novels.length === 0) {
        return Response.error("Không tìm thấy truyện nào trên " + BASE_URL + " (trang có thể đã ngừng hoạt động hoặc thay đổi cấu trúc).");
    }

    return Response.success(novels, getNextPage(doc));
}
