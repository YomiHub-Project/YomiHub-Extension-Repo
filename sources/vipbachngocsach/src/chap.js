load("config.js");

function execute(url) {
    var chapUrl = normalizeStoryUrl(url);
    var res = fetch(chapUrl, { headers: FETCH_HEADERS });
    if (!res || !res.ok) {
        var st = res ? res.status : 0;
        if (st === 401 || st === 403) {
            return Response.error("ĐĂNG NHẬP: Chương này yêu cầu đăng nhập tài khoản trên Bạch Ngọc Sách.");
        }
        return Response.error("KẾT NỐI: Không tải được nội dung chương (HTTP " + st + ").");
    }

    var doc = res.html();
    if (!doc) {
        return Response.error("Không phân tích được nội dung chương.");
    }

    var article = doc.select("article").first();
    if (!article) {
        var bodyText = cleanText(doc.text()).toLowerCase();
        if (bodyText.indexOf("đăng nhập") !== -1 || bodyText.indexOf("mở khóa") !== -1 || bodyText.indexOf("mua chương") !== -1) {
            return Response.error("ĐĂNG NHẬP: Chương VIP yêu cầu đăng nhập/mở khóa trên Bạch Ngọc Sách.");
        }
        return Response.error("Không tìm thấy nội dung chương trên Bạch Ngọc Sách.");
    }

    article.select("script, style, ins, noscript, iframe, button").remove();
    var html = article.html();
    if (!html || cleanText(article.text()).length === 0) {
        return Response.error("Nội dung chương trống hoặc yêu cầu mở khóa trên Bạch Ngọc Sách.");
    }

    return Response.success(html);
}
