load('config.js');
function execute(url) {
    let path = String(url || "").replace(/^https?:\/\/[^\/]+/, "").split("?")[0];
    if (!path.startsWith("/")) path = "/" + path;
    let target = BASE_URL + path;
    let response = fetch(target);
    if (response.ok) {
        let doc = response.html();
        let data = [];
        doc.select('.content-container img').forEach(e => {
            let img = (e.attr("data-src") || e.attr("src") || "").trim();
            if (img && !/ajax-loading\.gif/i.test(img)) {
                if (img.startsWith('/')) img = BASE_URL + img;
                data.push(img);
            }
        });
        return Response.success(data);
    }
    return null;
}
