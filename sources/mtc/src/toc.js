load("config.js");

function execute(url) {
    var info = parseBookUrl(url);
    var chapterSlug = info.latestChapterSlug;

    if (!chapterSlug) {
        chapterSlug = fetchFirstChapterSlug(info.mangaId);
        if (_lastFirstChapError) return Response.error(_lastFirstChapError);
    }
    if (!info.mangaId || !chapterSlug) {
        return Response.error("Không lấy được mã truyện hoặc chương đầu trên " + BASE_URL + " (trang có thể đã ngừng hoạt động).");
    }

    var chapterRes = fetch(AJAX_URL, {
        method: "POST",
        headers: {
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "x-requested-with": "XMLHttpRequest"
        },
        body: buildQueryString({
            action: "manga_get_reading_nav",
            manga: info.mangaId,
            chapter: chapterSlug,
            volume_id: 0,
            style: "select",
            type: "manga"
        })
    });
    var err = checkSiteError(chapterRes, AJAX_URL);
    if (err) return Response.error(err);

    var doc = Html.parse(chapterRes.text());
    var chapters = [];

    doc.select("option").forEach(function (item) {
        var itemSlug = cleanText(item.attr("value") || extractChapterSlug(item.attr("data-redirect")));
        if (!itemSlug) return;

        chapters.push({
            name: cleanText(item.text()),
            url: buildChapterLink(info, itemSlug, item.attr("data-redirect")),
            host: BASE_URL
        });
    });

    if (chapters.length === 0) {
        return Response.error("Không tìm thấy danh sách chương trên " + BASE_URL + ".");
    }

    chapters.reverse();
    return Response.success(chapters);
}
