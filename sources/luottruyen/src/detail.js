load("config.js");

function execute(url) {
    var res = fetchRetry(resolveUrl(url));
    if (!res || !res.ok) return Response.error("Không tải được trang truyện");
    var doc = res.html();
    if (!doc) return Response.error("Không parse được HTML");

    if (isNetSite()) {
        var nameEl = selFirst(doc, "h1[itemprop=name], h1");
        var name = nameEl ? nameEl.text().trim() : "";
        var covEl = selFirst(doc, ".book-info .poster img, img[itemprop=image]");
        var cover = covEl ? resolveUrl(covEl.attr("src") || "") : "";
        var author = "";
        var authorEl = selFirst(doc, ".book-meta .line:contains(Tác giả) .result");
        if (authorEl) author = authorEl.text().trim();
        var statusEl = selFirst(doc, ".book-meta .line:contains(Trạng thái) .result");
        var statusText = statusEl ? statusEl.text().trim() : "";
        var ongoing = !/(hoàn thành|full)/i.test(statusText);
        var descEl = selFirst(doc, "[itemprop=description]");
        var description = descEl ? descEl.text().trim() : "";
        var genres = [];
        var gLinks = doc.select(".book-info a[href*='/the-loai/']");
        for (var i = 0; i < gLinks.size(); i++) {
            var ga = gLinks.get(i);
            var gt = ga.text().trim();
            var gh = ga.attr("href") || "";
            if (gt && gh) genres.push({ title: gt, input: resolveUrl(gh), script: "gen.js" });
        }
        return Response.success({
            name: name,
            cover: cover,
            host: HOST,
            author: author,
            description: description,
            detail: statusText ? ("Tình trạng: " + statusText) : "",
            ongoing: ongoing,
            genres: genres
        });
    }

    var titleEl = selFirst(doc, "h1.title-detail");
    var n2 = titleEl ? titleEl.text().trim() : "";
    var coverEl = selFirst(doc, "div.col-image div.avatar img");
    var cv2 = coverEl ? resolveUrl(coverEl.attr("src") || "") : "";
    var auth2 = "";
    var authorLi = selFirst(doc, "li.author p.col-xs-10");
    if (authorLi) auth2 = authorLi.text().trim();
    var st2 = "";
    var statusLi = selFirst(doc, "li.status p.col-xs-10");
    if (statusLi) st2 = statusLi.text().trim();
    var desc2 = selFirst(doc, "div.detail-content p#summary");
    var genres2 = [];
    var gl2 = doc.select("a.tr-theloai");
    for (var j = 0; j < gl2.size(); j++) {
        var g2 = gl2.get(j);
        if (g2.text().trim()) genres2.push({ title: g2.text().trim(), input: resolveUrl(g2.attr("href") || ""), script: "gen.js" });
    }
    return Response.success({
        name: n2,
        cover: cv2,
        host: HOST,
        author: auth2,
        description: desc2 ? desc2.text().trim() : "",
        detail: st2 ? ("Tình trạng: " + st2) : "",
        ongoing: !/(hoàn thành|full)/i.test(st2),
        genres: genres2
    });
}
