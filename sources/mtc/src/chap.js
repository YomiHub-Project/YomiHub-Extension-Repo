load("config.js");

function execute(url) {
    var info = parseBookUrl(url);
    var chapterSlug = info.chapterSlug || extractChapterSlug(url);
    if (!info.mangaId || !chapterSlug) {
        return Response.error("Không xác định được mã truyện/chương trên " + BASE_URL + ".");
    }

    var ajaxUrl = AJAX_URL + "?" + buildQueryString({
        postID: info.mangaId,
        chapter: chapterSlug,
        "truyen-paged": 1,
        style: "paged",
        action: "chapter_navigate_page"
    });
    var response = fetch(ajaxUrl, {
        headers: {
            accept: "application/json, text/javascript, */*; q=0.01",
            "x-requested-with": "XMLHttpRequest"
        }
    });
    var err = checkSiteError(response, ajaxUrl);
    if (err) return Response.error(err);

    var payload = response.json();
    var html = extractAjaxContent(payload);
    if (!html) return Response.error("Nội dung chương trống hoặc trang " + BASE_URL + " đã ngừng hoạt động.");

    var doc = Html.parse(html);
    doc.select("script").remove();
    doc.select("style").remove();

    var content = doc.select(".text-left").html();
    if (!content) content = doc.select(".reading-content").html();
    if (!content) content = html;

    return Response.success(cleanReadingHtml(content));
}
