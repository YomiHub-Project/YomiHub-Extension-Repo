load("config.js");

function execute(url, page) {
    var p = page ? parseInt(page) : 1;
    // url = slug thể loại, VD: "tien-hiep"
    // WordPress /page/N/ permalink format
    var fetchUrl = p <= 1
        ? BASE_URL + "/the-loai/" + url + "/"
        : BASE_URL + "/the-loai/" + url + "/page/" + p + "/";

    var res = fetchRetry(fetchUrl);
    if (!res || !res.ok) return Response.error(tcHttpError(res, fetchUrl));
    var doc = res.html();
    var docErr = tcDocError(doc, fetchUrl);
    if (docErr) return Response.error(docErr);

    var items = parseList(doc);
    if (!items || items.length === 0) return Response.error("Không tìm thấy truyện nào trong thể loại " + url + " trên " + BASE_URL + ".");

    var next = getNextPage(doc, p);
    return Response.success(items, next);
}
