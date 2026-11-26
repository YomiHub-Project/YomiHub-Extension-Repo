load("config.js");

function execute(url) {
    let m = String(url || "").match(/\/(?:books|novel)\/(\d+)/);
    if (!m) return Response.success([]);

    let byNo = fetchJson("/api/v1/books/by-no/" + m[1]);
    let bookId = byNo && byNo.data && byNo.data.id;
    if (!bookId) return Response.success([]);

    let res = fetchJson("/api/v1/books/" + bookId + "/chapters");
    let arr = (res && res.data) ? res.data : [];
    let data = [];
    for (let i = 0; i < arr.length; i++) {
        let c = arr[i];
        if (!c || !c.chapter_no) continue;
        let locked = (c.is_free === false && !c.is_unlocked);
        let name = String(c.display_title || c.title || ("第" + (i + 1) + "章")).trim();
        if (locked) name += " 🔒";
        data.push({
            name: name,
            url: BASE_URL + "/read/" + c.chapter_no,
            host: BASE_URL
        });
    }
    return Response.success(data);
}
