load("config.js");

function execute(url) {
    var chapId = extractChapId(url);
    var novelId = extractNovelId(url);
    if (!chapId || !novelId) return Response.error("URL chương không hợp lệ");

    var webUrl = BASE_URL + "/truyen/x-" + shortId(novelId) + "/chuong/" + shortId(chapId);
    var res = fetch(webUrl);
    if (res && res.ok) {
        var doc = res.html();
        var els = doc.select(".chapter-content");
        var el = els.size() > 0 ? els.get(0) : null;
        if (el) {
            el.select("script, style, noscript, iframe").remove();
            var body = String(el.html() || "");
            // 0.1.8: chương khoá có khi vẫn có khung nội dung nhưng trống
            if (/<img/i.test(body) || stripHtml(body)) return Response.success(body);
        }
        // trang chỉ in "Đang kiểm tra quyền truy cập" khi chương không mở cho khách
        if (el || /quyền truy cập|Nội dung bảo mật/i.test(String(doc.select("body").text() || ""))) {
            return Response.error("ĐĂNG NHẬP: Valvrareteam chỉ mở chương này cho tài khoản đã đăng nhập hoặc đã thuê tập. Mở nguồn bằng WebView trong ứng dụng, đăng nhập tài khoản của bạn rồi tải lại.");
        }
    }
    return Response.error("Không tải được nội dung chương");
}
