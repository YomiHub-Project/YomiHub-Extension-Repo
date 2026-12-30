var BASE_URL = "https://luottruyen.net";
try {
    if (typeof DOMAIN !== "undefined" && DOMAIN) {
        var d = String(DOMAIN).replace(/\/+$/, "");
        if (/^https?:\/\//i.test(d)) BASE_URL = d;
    }
} catch (e) {}
var HOST = BASE_URL;

var FETCH_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.5",
    "Referer": BASE_URL + "/"
};
var FETCH_OPTIONS = { headers: FETCH_HEADERS };

function isNetSite() {
    return /luottruyen\.net/i.test(BASE_URL);
}

function selFirst(el, css) {
    var items = el.select(css);
    return items.size() > 0 ? items.get(0) : null;
}

function resolveUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.indexOf("http") === 0) return url;
    return BASE_URL + (url.charAt(0) === "/" ? url : "/" + url);
}

function fetchRetry(url) {
    var res = fetch(url, FETCH_OPTIONS);
    if (!res) return res;
    if (!res.ok && (res.status === 429 || res.status >= 500 || res.status === 0)) {
        try { sleep(600); } catch (e) {}
        res = fetch(url, FETCH_OPTIONS);
    }
    return res;
}

function parseItems(doc) {
    var items = [];
    if (isNetSite()) {
        var cards = doc.select(".main-wrapper div.item");
        for (var i = 0; i < cards.size(); i++) {
            var card = cards.get(i);
            var titleA = selFirst(card, ".info h3 a, h3 a");
            if (!titleA) continue;
            var name = titleA.text().trim();
            var href = titleA.attr("href") || "";
            if (!name || !href) continue;
            var img = selFirst(card, ".cover img, img");
            var cover = img ? (img.attr("data-src") || img.attr("data-original") || img.attr("src") || "") : "";
            var descEl = selFirst(card, ".info p.line:last-child");
            items.push({
                name: name,
                cover: cover ? resolveUrl(cover) : "",
                link: resolveUrl(href),
                description: descEl ? descEl.text().replace(/\s+/g, " ").trim() : "",
                host: HOST
            });
        }
        return items;
    }
    var cards2 = doc.select("div.items div.item");
    for (var j = 0; j < cards2.size(); j++) {
        var c2 = cards2.get(j);
        var t2 = selFirst(c2, "figcaption h3 a");
        if (!t2) continue;
        var n2 = t2.text().trim();
        var h2 = t2.attr("href") || "";
        if (!n2 || !h2) continue;
        var im2 = selFirst(c2, "div.image a img");
        var cv2 = im2 ? (im2.attr("data-original") || im2.attr("data-src") || im2.attr("src") || "") : "";
        var chapA = selFirst(c2, "figcaption ul li.chapter a");
        items.push({
            name: n2,
            cover: cv2 ? resolveUrl(cv2) : "",
            link: resolveUrl(h2),
            description: chapA ? chapA.text().trim() : "",
            host: HOST
        });
    }
    return items;
}

function getNextPage(doc, currentPage) {
    var nextPage = String(currentPage + 1);
    var pageLinks = doc.select(".pagination a[href], ul.pagination a[href]");
    for (var j = 0; j < pageLinks.size(); j++) {
        var ph = pageLinks.get(j).attr("href") || "";
        if (ph.indexOf("page=" + nextPage) >= 0) return nextPage;
    }
    return null;
}
