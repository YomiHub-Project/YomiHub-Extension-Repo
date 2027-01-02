load('bypass.js');
load('config.js');
function execute(url, page) {
    if (!page) page = '1';
    var current = parseInt(page, 10);
    if (isNaN(current) || current < 1) current = 1;
    var path = String(url || '').replace(/^https?:\/\/[^\/]+/i, '').replace(/\/+$/, '').replace(/\/trang-\d+$/i, '');
    if (path && path.charAt(0) !== '/') path = '/' + path;
    // the random list has no pagination: "/truyen-ngau-nhien/trang-1" answers 404
    var single = path === '/truyen-ngau-nhien';
    var requestUrl = BASE_URL + path + (single ? "" : "/trang-" + current);
    var doc = bypass(requestUrl, fetch(requestUrl).html());

    if (doc) {
        var novelList = [];
        var next = null;
        var pLinks = doc.select(single ? "none" : ".page_redirect a[href]");
        for (var i = 0; i < pLinks.size(); i++) {
            var href = String(pLinks.get(i).attr("href") || "");
            var m = href.match(/\/trang-(\d+)/);
            if (!m || !m[1]) continue;
            var n = parseInt(m[1], 10);
            if (!isNaN(n) && n > current && (next === null || n < next)) next = n;
        }
        doc.select("#main_homepage .list_grid li").forEach(function (e) {
            var imgEl = e.select(".book_avatar img").first();
            var cover = "";
            if (imgEl) {
                var attrs = ["src", "data-original", "data-src", "data-fb"];
                for (var j = 0; j < attrs.length; j++) {
                    var v = String(imgEl.attr(attrs[j]) || "").trim();
                    if (v && v.indexOf("data:image/") !== 0) { cover = v; break; }
                }
            }
            if (cover.indexOf("//") === 0) cover = "https:" + cover;
            var linkEl = e.select(".book_name a").first();
            if (!linkEl) return;
            novelList.push({
                name: e.select(".book_name").text(),
                link: linkEl.attr("href"),
                description: e.select(".last_chapter").text(),
                cover: cover,
                host: BASE_URL
            });
        });

        return Response.success(novelList, next !== null ? String(next) : null);
    }

    return null;
}
