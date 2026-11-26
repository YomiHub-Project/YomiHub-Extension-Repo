load('config.js');

function findTcvManga(slug, embed) {
    var ep = embed ? "_embed=1&" : "";
    var res = fetch(BASE_URL + "/wp-json/wp/v2/manga?" + ep + "slug=" + encodeURIComponent(slug));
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
        var sr = fetch(BASE_URL + "/wp-json/wp/v2/manga?" + ep + "per_page=20&search=" + queries[qi]);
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
    var item = findTcvManga(slug, true);
    if (!item) return null;

    var name = (item.title && item.title.rendered) || slug;
    var desc = (item.content && item.content.rendered) || "";
    var cover = "";
    if (item._embedded && item._embedded["wp:featuredmedia"] && item._embedded["wp:featuredmedia"][0]) {
        cover = item._embedded["wp:featuredmedia"][0].source_url || "";
    }
    var author = "";
    var genres = [];
    if (item._embedded && item._embedded["wp:term"]) {
        var termArrays = item._embedded["wp:term"];
        for (var t = 0; t < termArrays.length; t++) {
            var sub = termArrays[t] || [];
            for (var k = 0; k < sub.length; k++) {
                if (sub[k].taxonomy === "author_tax" && !author) {
                    author = sub[k].name;
                } else if (sub[k].taxonomy === "genre") {
                    genres.push({ title: sub[k].name, input: sub[k].slug });
                }
            }
        }
    }

    return Response.success({
        name: name,
        cover: cover,
        author: author,
        description: desc,
        detail: "Mã truyện: " + item.id,
        host: BASE_URL,
        genres: genres,
        ongoing: item.manga_status !== "completed",
        url: url
    });
}
