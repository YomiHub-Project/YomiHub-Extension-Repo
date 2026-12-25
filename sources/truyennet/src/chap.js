load('config.js');

function parseChap(doc) {
    // Primary: #story contains only the actual text content
    let contentEl = doc.select("#story").first();
    if (contentEl) {
        contentEl.select("script").remove();
        contentEl.select("ins").remove();
        contentEl.select("iframe").remove();
        contentEl.select(".ads").remove();
        contentEl.select(".quangcao").remove();
        let h = contentEl.html();
        if (h && h.trim().length > 0) return h;
    }

    // Fallback: use .vung-doc but strip navigation/header elements
    let vungDoc = doc.select(".vung-doc").first();
    if (vungDoc) {
        vungDoc.select(".chapter_wrap").remove();
        vungDoc.select(".chapter_control").remove();
        vungDoc.select("#download-book").remove();
        vungDoc.select("h1").remove();
        vungDoc.select("h2").remove();
        vungDoc.select("script").remove();
        vungDoc.select("ins").remove();
        vungDoc.select("iframe").remove();
        vungDoc.select(".ads").remove();
        vungDoc.select(".quangcao").remove();
        let h = vungDoc.html();
        if (h && h.trim().length > 0) return h;
    }

    // Last fallback
    let fallbackEl = doc.select("#chapter-content").first();
    if (!fallbackEl) fallbackEl = doc.select(".chapter-content").first();
    if (fallbackEl) {
        fallbackEl.select("script").remove();
        let h = fallbackEl.html();
        if (h && h.trim().length > 0) return h;
    }
    return "";
}

function execute(url) {
    if (!url.startsWith("http")) {
        url = BASE_URL + url;
    }
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);

    let lastStatus = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
        let response = fetch(url, {
            headers: {
                "Referer": BASE_URL + "/",
                "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.5"
            }
        });
        if (response && response.ok) {
            let html = parseChap(response.html());
            if (html) return Response.success(html);
        }
        lastStatus = response ? response.status : 0;
        if (attempt < 3) {
            let waitMs = lastStatus === 429 ? (1800 * (attempt + 1)) : (700 * (attempt + 1));
            try { sleep(waitMs); } catch (e) {}
        }
    }
    return Response.error("Không tải được nội dung chương (HTTP " + lastStatus + ") tại " + url);
}
