var BASE_URL = "https://bachngocsach.space";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (e) {}
try {
    if (CONFIG_URL && String(CONFIG_URL).indexOf("be-app-vip") === -1) {
        BASE_URL = String(CONFIG_URL).replace(/\/+$/, "");
    }
} catch (e) {}

var FETCH_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.5",
    "Referer": BASE_URL + "/"
};

var DEFAULT_TOC_ACTION_ID = "1d57a4adabe1c7540b9395d0291269a0f07b15d0";

function absUrl(url) {
    if (!url) return "";
    url = String(url).trim();
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return BASE_URL + "/" + url;
}

function normalizeStoryUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    // Convert legacy reader API chapter URL if saved in history
    var oldChap = /\/api\/stories\/([^\/?#]+)\/chapters\/([0-9a-zA-Z._-]+)/i.exec(url);
    if (oldChap) {
        return BASE_URL + "/truyen/" + oldChap[1] + "/chuong-" + oldChap[2];
    }
    var m = /\/truyen\/([^\/?#]+)(?:\/([^\/?#]+))?/i.exec(url);
    if (m) {
        return BASE_URL + "/truyen/" + m[1] + (m[2] ? "/" + m[2] : "");
    }
    return absUrl(url).replace(/^https?:\/\/[^\/?#]+/i, BASE_URL);
}

function extractBookSlug(url) {
    var m = /\/truyen\/([^\/?#]+)/i.exec(String(url || ""));
    return m ? m[1] : "";
}

function cleanText(s) {
    return String(s || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

function appendPage(url, page) {
    var u = String(url || BASE_URL);
    if (u.indexOf("http") !== 0) u = absUrl(u);
    if (/([?&])page=\d+/i.test(u)) {
        return u.replace(/([?&])page=\d+/i, "$1page=" + page);
    }
    return u + (u.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
}

function parseListDoc(doc) {
    var links = doc.select("a[href*='/truyen/']");
    var map = {};
    var order = [];
    var i;

    for (i = 0; i < links.size(); i++) {
        var a = links.get(i);
        var href = a.attr("href") || "";
        var m = /^\/truyen\/([^\/?#]+)\/?$/.exec(href);
        if (!m) {
            m = /https?:\/\/[^\/]+\/truyen\/([^\/?#]+)\/?$/.exec(href);
        }
        if (!m) continue;
        var slug = m[1];
        if (slug === "moi" || slug === "hot") continue;

        if (!map[slug]) {
            map[slug] = {
                name: "",
                link: BASE_URL + "/truyen/" + slug,
                cover: "",
                description: "",
                host: BASE_URL
            };
            order.push(slug);
        }

        var imgs = a.select("img");
        if (imgs.size() > 0) {
            var img = imgs.first();
            var src = img.attr("src") || img.attr("data-src") || "";
            if (src && src.indexOf("data:") !== 0 && !map[slug].cover) {
                map[slug].cover = absUrl(src);
            }
            var alt = cleanText(img.attr("alt") || "");
            if (alt && !map[slug].name) {
                map[slug].name = alt;
            }
        } else {
            var txt = cleanText(a.text());
            if (txt && txt.length > 1 && txt !== "Đọc ngay" && txt !== "Đọc từ đầu") {
                map[slug].name = txt;
            }
        }
    }

    var books = [];
    for (i = 0; i < order.length; i++) {
        var item = map[order[i]];
        if (item.name && item.link) {
            books.push(item);
        }
    }
    return books;
}

function getNextPage(doc, currentPage) {
    var nextP = currentPage + 1;
    var nextLinks = doc.select("a[href*='page=" + nextP + "']");
    if (nextLinks.size() > 0) {
        return String(nextP);
    }
    return null;
}

function fetchBookList(url, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var target = appendPage(url, p);
    var res = fetch(target, { headers: FETCH_HEADERS });
    if (!res || !res.ok) {
        var st = res ? res.status : 0;
        return Response.error("KẾT NỐI: Không tải được danh sách Bạch Ngọc Sách (" + target + ", HTTP " + st + ").");
    }
    var doc = res.html();
    if (!doc) {
        return Response.error("Không phân tích được HTML từ Bạch Ngọc Sách.");
    }
    var books = parseListDoc(doc);
    var next = books.length > 0 ? getNextPage(doc, p) : null;
    return Response.success(books, next);
}

function extractBookId(html, slug) {
    var raw = String(html || "").replace(/\\"/g, '"');
    var escSlug = String(slug || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var m;

    if (escSlug) {
        m = new RegExp('"_id":"([a-f0-9]{24})","slugId":"' + escSlug + '"', "i").exec(raw);
        if (m) return m[1];
    }
    m = /"book":\{"_id":"([a-f0-9]{24})"/i.exec(raw);
    if (m) return m[1];

    m = /"_id":"([a-f0-9]{24})","slugId":"[^"]+"/i.exec(raw);
    if (m) return m[1];

    m = /\/sing\/cover\/([a-f0-9]{24})\./i.exec(raw);
    if (m) return m[1];

    return "";
}

function discoverTocActionId(html) {
    var m = /\/_next\/static\/chunks\/app\/truyen\/%5Bid%5D\/page-[^"']+\.js/.exec(String(html || ""));
    if (!m) return DEFAULT_TOC_ACTION_ID;

    var chunkRes = fetch(BASE_URL + m[0], { headers: FETCH_HEADERS });
    if (!chunkRes || !chunkRes.ok) return DEFAULT_TOC_ACTION_ID;

    var js = chunkRes.text() || "";
    var expMatch = /KE\s*:\s*function\s*\(\s*\)\s*\{\s*return\s+([a-zA-Z0-9_$]+)\s*\}/.exec(js);
    if (expMatch) {
        var varName = expMatch[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        var idMatch = new RegExp("(?:^|[,;\\s])" + varName + "=\\(0,[a-zA-Z0-9_$.$]+\\)\\(\"([a-f0-9]{40})\"\\)").exec(js);
        if (idMatch) return idMatch[1];
    }
    return DEFAULT_TOC_ACTION_ID;
}
