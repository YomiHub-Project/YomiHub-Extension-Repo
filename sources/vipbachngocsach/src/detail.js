load("config.js");

function execute(url) {
    var storyUrl = normalizeStoryUrl(url);
    var res = fetch(storyUrl, { headers: FETCH_HEADERS });
    if (!res || !res.ok) {
        var st = res ? res.status : 0;
        return Response.error("KẾT NỐI: Không tải được trang truyện Bạch Ngọc Sách (HTTP " + st + ").");
    }
    var doc = res.html();
    if (!doc) {
        return Response.error("Không đọc được nội dung trang truyện.");
    }

    var title = "";
    var ogTitle = doc.select("meta[property='og:title']").first();
    if (ogTitle) title = cleanText(ogTitle.attr("content") || "");
    if (!title) {
        var h1 = doc.select("h1").first();
        if (h1) title = cleanText(h1.text());
    }

    var cover = "";
    var ogImg = doc.select("meta[property='og:image']").first();
    if (ogImg) cover = absUrl(ogImg.attr("content") || "");

    var description = "";
    var metaDesc = doc.select("meta[name='description']").first();
    if (metaDesc) description = cleanText(metaDesc.attr("content") || "");

    var author = "";
    var authorHref = "";
    var authorEl = doc.select("#book-author a").first();
    if (authorEl) {
        author = cleanText(authorEl.text());
        authorHref = authorEl.attr("href") || "";
    }

    var statusText = "";
    var statusEl = doc.select("#book-status").first();
    if (statusEl) {
        statusText = cleanText(statusEl.text().replace(/Tình trạng\s*:/i, ""));
    }
    var lowerStatus = statusText.toLowerCase();
    var ongoing = lowerStatus.indexOf("hoàn") === -1 && lowerStatus.indexOf("complete") === -1;

    var genres = [];
    var genreEls = doc.select("#book-categories a[href*='/the-loai/']");
    var i;
    for (i = 0; i < genreEls.size(); i++) {
        var ga = genreEls.get(i);
        var gTitle = cleanText(ga.text());
        var gHref = ga.attr("href") || "";
        if (!gTitle || !gHref) continue;
        genres.push({
            title: gTitle,
            input: absUrl(gHref),
            script: "source.js"
        });
    }

    var suggests = [];
    if (author && authorHref) {
        suggests.push({
            title: "Cùng tác giả: " + author,
            input: absUrl(authorHref),
            script: "suggest.js"
        });
    }

    var detail = "";
    if (statusText) detail = "Tình trạng: " + statusText;

    return Response.success({
        name: title,
        cover: cover,
        host: BASE_URL,
        author: author,
        description: description,
        detail: detail,
        ongoing: ongoing,
        genres: genres,
        suggests: suggests
    });
}
