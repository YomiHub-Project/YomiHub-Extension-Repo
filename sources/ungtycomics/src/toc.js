load('config.js');
function execute(url) {
    let page = "1";
    let data = [];
    let seen = {};
    let path = String(url || "").replace(/^https?:\/\/[^\/]+/, "").split("?")[0];
    if (!path.startsWith("/")) path = "/" + path;
    for (let guard = 0; guard < 50; guard++) {
        let target = BASE_URL + path + "?page=" + page;
        let response = fetch(target);
        if (!response.ok) return Response.error("Lỗi: " + response.status);
        let doc = response.html();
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
        doc.select('.cnt-list-chapter .item-right .episode-title a, .cnt-list-chapter a.chapter-list-btn').forEach(e => {
            let href = e.attr("href");
            if (href && !seen[href]) {
                seen[href] = true;
                data.unshift({
                    name: e.text().trim(),
                    url: href,
                    host: BASE_URL
                });
            }
        });
        if (!nextPage || nextPage === page) break;
        page = nextPage;
    }
    return Response.success(data);
}
