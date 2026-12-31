load("config.js");

function slugToTitle(slug) {
    var parts = String(slug || "").split("-");
    var out = [];
    var i;
    for (i = 0; i < parts.length; i++) {
        if (!parts[i]) continue;
        out.push(parts[i].charAt(0).toUpperCase() + parts[i].substring(1));
    }
    return out.join(" ");
}

function execute() {
    var res = fetch(BASE_URL + "/sitemap.xml", { headers: FETCH_HEADERS });
    if (!res || !res.ok) {
        var st = res ? res.status : 0;
        return Response.error("KẾT NỐI: Không tải được danh mục thể loại Bạch Ngọc Sách (HTTP " + st + ").");
    }
    var xml = res.text() || "";
    var re = /\/the-loai\/([a-z0-9-]+)(?:<|\s|\/)/gi;
    var m;
    var seen = {};
    var genres = [];
    while ((m = re.exec(xml)) !== null) {
        var slug = m[1];
        if (!slug || seen[slug]) continue;
        seen[slug] = true;
        genres.push({
            title: slugToTitle(slug),
            input: BASE_URL + "/the-loai/" + slug,
            script: "source.js"
        });
    }
    return Response.success(genres);
}
