load('config.js');
function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    let response = fetch(url);
    if (response.ok) {
        let doc = response.html();
        let name0 = doc.select("h1.article-title").text().trim();
        let name = name0;
        let author = "";
        if (name.indexOf("_") >= 0) {
            author = name.split(/[_ ]+/).pop();
            name = name.replace("_" + author, "");
            if (author.indexOf("【") >= 0) {
                author = author.split("【")[0];
            }
        }

        let ps = doc.select("article.article-content p");
        let descEl = ps.size() > 1 ? ps.get(1) : (ps.size() > 0 ? ps.get(0) : null);
        let description = "";
        if (descEl) {
            let dh = String(descEl.html() || "");
            description = dh.indexOf("　　") >= 0 ? dh.replace(/　　/g, "<br>") : String(descEl.text() || "").trim();
        }

        return Response.success({
            name: name,
            author: author,
            description: description,
            detail: "作者： " + author + "<br>" + doc.select(".meta time.muted").text(),
            host: BASE_URL
        });
    }
    return null;
}
