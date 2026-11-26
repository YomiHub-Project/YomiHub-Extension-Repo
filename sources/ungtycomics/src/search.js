load('config.js');
function execute(key, page) {
    if (!page) page = "1";
    let response = fetch(BASE_URL + "/tim-truyen?keyword=" + encodeURIComponent(key || "") + "&page=" + page);
    if (response.ok) {
        const doc = response.html();
        let els = doc.select('[class="pagination customer-pagination"] li');
        let nextPage = null;
        let bool = false;
        for (let i = 0; i < els.size(); i++) {
            let ss = els.get(i).text().trim();
            if (ss && bool && /^\d+$/.test(ss)) {
                nextPage = ss;
                break;
            }
            if (ss == page) bool = true;
        }
        let data = [];
        let nameHtml = doc.select('[class="row list-comics"] .content-title');
        let descriptionHtml = doc.select('[class="row list-comics"] .chapter-item');
        let imageHtml = doc.select('[class="row list-comics"] .content-image');
        for (let i = 0; i < nameHtml.size(); i++) {
            let name = nameHtml.get(i).text().trim();
            let imgEl = imageHtml.get(i).select("img").first();
            let cover = imgEl ? (imgEl.attr("data-src") || imgEl.attr("src") || "") : "";
            if (cover && cover.startsWith("/")) cover = BASE_URL + cover;
            let link = nameHtml.get(i).select("a").attr("href");
            let description = descriptionHtml.get(i).select("a").text().trim() + " · " + descriptionHtml.get(i).select("span").last().text().trim();
            data.push({
                name: name,
                link: link,
                cover: cover,
                description: description,
                host: BASE_URL
            });
        }
        return Response.success(data, nextPage);
    }
    return Response.error("Kiểm tra lại?");
}
