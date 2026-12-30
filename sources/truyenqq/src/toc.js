load('bypass.js');
load('config.js');
function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);

    var doc = bypass(url, Http.get(url).html());
    if(doc) {
        var list = [];
        var seen = {};
        var el = doc.select(".works-chapter-list a");
        for (var i = el.size() - 1; i >= 0; i--) {
            var e = el.get(i);
            var href = String(e.attr("href") || "").trim();
            if (!href || seen[href]) continue;
            seen[href] = 1;
            list.push({
                name: e.text(),
                url: href,
                host: BASE_URL,
            });
        }
        return Response.success(list);
    }

    return null;
}