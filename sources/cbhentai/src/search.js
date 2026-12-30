load("config.js");

function execute(keyword, page) {
    var q = encodeURIComponent(keyword);
    var p = parseInt(page, 10) || 1;
    var fetchUrl = BASE_URL + (p > 1 ? "/page/" + p : "") + "/?s=" + q + "&post_type=wp-manga";
    var res = fetch(fetchUrl, FETCH_OPTIONS);
    checkCloudflare(res);
    if (!res || !res.ok) return Response.success([], null);
    var doc = res.html();
    if (!doc) return Response.success([], null);

    // 0.1.5 (30/12/2026): kết quả tìm nằm trong article.m-search-card (giao diện mới); .c-tabs-item__content là giao diện cũ
    var items = [];
    var seen = {};
    var cards = doc.select("article.m-search-card, .c-tabs-item__content");
    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        var titleA = selFirst(card, ".m-sc-title a, .post-title h3 a, .post-title a");
        if (!titleA) continue;
        var name = titleA.text().trim();
        var link = titleA.attr("href") || "";
        if (!link || seen[link]) continue;
        seen[link] = true;

        var imgEl = selFirst(card, ".m-sc-thumb img, .tab-thumb img, img");
        var cover = pickImg(imgEl);

        items.push({ name: name, link: link, host: HOST, cover: cover });
    }

    return Response.success(items, items.length >= 18 ? String(p + 1) : null);
}
