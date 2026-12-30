load('config.js');
function execute(url, page) {
    if (!page) page = '1';

    let response = fetch(url + "/trang-" + page);

    if (response.ok) {
        let doc = response.html();
        let novelList = [];
        let nextEl = doc.select(".pagination > li.active + li").last();
        let next = nextEl ? nextEl.text() : "";
        doc.select(".list-truyen div[itemscope]").forEach(e => {
            let linkEl = e.select(".truyen-title > a").first();
            if (!linkEl) return;
            novelList.push({
                name: linkEl.text(),
                link: linkEl.attr("href"),
                description: e.select(".author").text(),
                cover: e.select("img.cover").attr("src") || e.select("[data-image]").attr("data-image"),
                host: BASE_URL,
            });
        });
        return Response.success(novelList, next);
    }
    return null;
}