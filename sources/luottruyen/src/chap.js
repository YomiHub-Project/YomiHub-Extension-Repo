load("config.js");

function execute(url) {
    var res = fetch(resolveUrl(url), {
        headers: {
            "User-Agent": FETCH_HEADERS["User-Agent"],
            "Referer": BASE_URL + "/",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.5"
        }
    });
    if (!res || !res.ok) return Response.error("Không tải được trang chương: " + (res ? res.status : "null"));
    var doc = res.html();
    if (!doc) return Response.error("Không parse được HTML");

    var imgs = doc.select(".reading-content img");
    if (!imgs || imgs.size() === 0) imgs = doc.select("#view-chapter img");
    if (!imgs || imgs.size() === 0) imgs = doc.select(".reading-detail .page-chapter img");
    if (!imgs || imgs.size() === 0) imgs = doc.select(".chapter-content img");

    var out = [];
    var seen = {};
    for (var i = 0; i < imgs.size(); i++) {
        var img = imgs.get(i);
        var src = img.attr("data-src") || img.attr("data-original") || img.attr("data-cdn") || img.attr("src") || "";
        src = src.trim();
        if (!src || /data:image|placeholder|loading\.svg|blank\.|1x1|logo|avatar/i.test(src)) continue;
        src = resolveUrl(src);
        if (seen[src]) continue;
        seen[src] = true;
        out.push(src);
    }

    if (out.length === 0) {
        if (selFirst(doc, "a[href*='/Account/Login'], a[href*='/dang-nhap'], .login-page-wrapper")) {
            return Response.error("Vui lòng đăng nhập bằng Webview để xem chương này");
        }
        return Response.error("Không tìm thấy ảnh chương");
    }
    return Response.success(out);
}
