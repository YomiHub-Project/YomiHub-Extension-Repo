load("config.js");

function execute(url) {
    if (isNetSite()) {
        var res = fetchRetry(resolveUrl(url));
        if (!res || !res.ok) return Response.error("Không tải được mục lục");
        var doc = res.html();
        if (!doc) return Response.error("Không parse được HTML");
        var els = doc.select(".reading-list .item a[href]");
        var list = [];
        var seen = {};
        for (var i = 0; i < els.size(); i++) {
            var a = els.get(i);
            var href = a.attr("href") || "";
            var name = a.text().trim();
            if (!href || !name || seen[href]) continue;
            seen[href] = true;
            list.push({ name: name, url: resolveUrl(href), host: HOST });
        }
        list.reverse();
        return Response.success(list);
    }

    var storyId = url.replace(/\/$/, "").split("-").pop();
    var res2 = fetch(BASE_URL + "/Story/ListChapterByStoryID", {
        method: "POST",
        headers: {
            "User-Agent": FETCH_HEADERS["User-Agent"],
            "Referer": url,
            "X-Requested-With": "XMLHttpRequest",
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
        body: "StoryID=" + storyId
    });
    var doc2 = res2 && res2.ok ? res2.html() : null;
    if (!doc2) {
        var rfb = fetchRetry(resolveUrl(url));
        doc2 = rfb && rfb.ok ? rfb.html() : null;
    }
    if (!doc2) return Response.error("Không tải được mục lục");
    var rows = doc2.select("li.row, #nt_listchapter li, .list-chapter li");
    var chs = [];
    for (var j = 0; j < rows.size(); j++) {
        var row = rows.get(j);
        if ((row.attr("class") || "").indexOf("heading") >= 0) continue;
        var link = selFirst(row, "div.chapter a, .chapter a, a");
        if (!link) continue;
        var chName = link.text().trim();
        var chHref = link.attr("href") || "";
        if (!chName || !chHref) continue;
        chs.push({ name: chName, url: resolveUrl(chHref), host: HOST });
    }
    chs.reverse();
    return Response.success(chs);
}
