load("config.js");

function execute(key, page) {
    var keyword = normalizeSpace(key);
    if (!keyword) return Response.success([], null);

    var currentPage = page ? parseInt(page, 10) : 1;
    if (!(currentPage > 0)) currentPage = 1;

    var searchUrl = BASE_URL + "/search?s=" + encodeURIComponent(keyword);
    var res = fetchRetry(buildPagedUrl(searchUrl, currentPage));
    if (!res || !res.ok) {
        var body = res && res.text ? (res.text() || "") : "";
        if (res && (res.status === 403 || res.status === 503) && /cf_chl|challenge-platform|Just a moment|cf-turnstile/i.test(body.slice(0, 20000))) {
            throw new Error("CLOUDFLARE: trang " + BASE_URL + " yêu cầu xác minh. Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.");
        }
        return Response.error("Khong tai duoc ket qua tim kiem");
    }

    var doc = res.html();
    if (!doc) return Response.error("Khong doc duoc ket qua tim kiem");

    var items = parseListItems(doc);
    var next = getNextPage(doc, currentPage);
    return Response.success(items, next);
}