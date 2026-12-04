load("config.js");

function execute() {
    var res = fetchRetry(isNetSite() ? (BASE_URL + "/") : (BASE_URL + "/tim-truyen"));
    if (!res || !res.ok) return Response.success([]);
    var doc = res.html();
    if (!doc) return Response.success([]);
    var links = doc.select(isNetSite() ? "a[href*='/the-loai/']" : "ul.dropdown-menu.megamenu a[href*='/tim-truyen/']");
    var genres = [];
    var seen = {};
    for (var i = 0; i < links.size(); i++) {
        var a = links.get(i);
        var name = a.text().trim();
        var href = a.attr("href") || "";
        if (!name || !href || name === "Tất cả" || seen[name]) continue;
        seen[name] = true;
        genres.push({ title: name, input: resolveUrl(href), script: "gen.js" });
    }
    return Response.success(genres);
}
