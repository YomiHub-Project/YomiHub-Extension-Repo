load('config.js');

function findTcvMangaToc(slug) {
    var res = fetch(BASE_URL + "/wp-json/wp/v2/manga?slug=" + encodeURIComponent(slug));
    if (res && res.ok) {
        var list = res.json();
        if (list && list.length) {
            for (var i = 0; i < list.length; i++) {
                if (list[i].slug === slug) return list[i];
            }
            return list[0];
        }
    }
    var words = slug.split("-").filter(function (w) { return w.length > 0; });
    var queries = [];
    if (words.length >= 3) queries.push(words.slice(0, 3).join("+"));
    if (words.length >= 2) queries.push(words.slice(0, 2).join("+"));
    if (words.length >= 1) queries.push(words[0]);
    for (var qi = 0; qi < queries.length; qi++) {
        var sr = fetch(BASE_URL + "/wp-json/wp/v2/manga?per_page=20&search=" + queries[qi]);
        if (!sr || !sr.ok) continue;
        var sList = sr.json();
        if (!sList || !sList.length) continue;
        for (var j = 0; j < sList.length; j++) {
            if (sList[j].slug === slug) return sList[j];
        }
    }
    return null;
}

function execute(url) {
    var slug = String(url || "").replace(/\/+$/, "").split("/").pop();
    if (!slug) return null;
    var item = findTcvMangaToc(slug);
    if (!item) return null;
    var mangaId = item.id;

    var chapters = [];
    var paged = 1;
    var totalPages = 1;

    while (paged <= totalPages && paged <= 50) {
        var tocRes = fetch(BASE_URL + "/wp-json/initmanga/v1/chapters?manga_id=" + mangaId + "&paged=" + paged + "&per_page=100");
        if (!tocRes || !tocRes.ok) break;
        var json = tocRes.json();
        if (!json || !json.items || !json.items.length) break;
        totalPages = json.total_pages || 1;

        for (var c = 0; c < json.items.length; c++) {
            var it = json.items[c];
            chapters.push({
                name: it.title || ("Chương " + it.number),
                url: BASE_URL + "/wp-json/initmanga/v1/chapter/" + it.id,
                web: [it.link, it.url, it.permalink, url].filter(function (u) { return /^https:/.test(u || "") && !/wp-json/.test(u); })[0] || "", // 0.1.8: nút WebView mở trang, không mở API
                host: BASE_URL
            });
        }
        paged++;
    }

    chapters.reverse();
    return Response.success(chapters);
}
