load('config.js');
function execute(url) {
    let path = String(url || "").replace(/^https?:\/\/[^\/]+/, "").split("?")[0];
    if (!path.startsWith("/")) path = "/" + path;
    let target = BASE_URL + path;
    let response = fetch(target);
    if (response.ok) {
        let doc = response.html();
        let name = doc.select(".title-heading").text().trim();
        let coverEl = doc.select('.comics-thumbnail img').first();
        let cover = coverEl ? (coverEl.attr('src') || coverEl.attr('data-src') || '') : '';
        if (cover && cover.startsWith('/')) cover = BASE_URL + cover;
        const el = doc.select(".comics-info .meta_item");

        let author = "";
        let ongoing = false;
        let genres = [];
        let detail = `Ngày cập nhật: ${doc.select(".comics-info .meta .updated").text()}<br>Lượt xem: ${doc.select(".comics-info .meta .viewer").text().trim()}<br>`;
        for (let i = 0; i < el.size(); i++) {
            let e = el.get(i);
            let lbl = e.select(".meta_label").text().trim();
            let info = e.select(".meta_info").text().trim();
            if (/Tác giả/i.test(lbl) && info) author = info;
            if (/Đang tiến hành|Đang cập nhật/i.test(e.text())) ongoing = true;
            detail += lbl + " " + info + "<br>";
        }
        if (!author) author = "Ưng Tỷ Comics";
        doc.select(".comics-info .meta_item a[href*='/tim-truyen/']").forEach(a => {
            let gTitle = a.text().trim();
            let gHref = String(a.attr("href") || "").replace(/^https?:\/\/[^\/]+/, "");
            if (gTitle && gHref) genres.push({ title: gTitle, input: gHref, script: "gen.js" });
        });
        let description = doc.select(".structure").text().replace(name, "").trim();
        return Response.success({
            name: name,
            cover: cover,
            author: author,
            detail: detail,
            host: BASE_URL,
            description: description,
            genres: genres,
            ongoing: ongoing
        });
    }
    return null;
}
