var BASE_URL = "https://lnkuro.top";
var HOST = "https://lnkuro.top";
var BROWSER_TIMEOUT = 8000;
var LAST_LOAD_ERROR = "";

var FETCH_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.5",
    "Referer": BASE_URL + "/"
};
var FETCH_OPTIONS = { headers: FETCH_HEADERS };

function selFirst(el, css) {
    var r = el.select(css);
    return r.size() > 0 ? r.get(0) : null;
}

function resolveUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("http") === 0) return url;
    return BASE_URL + (url.charAt(0) === "/" ? url : "/" + url);
}

function setLoadError(message) {
    LAST_LOAD_ERROR = message || "";
    return null;
}

function getLoadError(defaultMessage) {
    return LAST_LOAD_ERROR || defaultMessage || "Không tải được dữ liệu";
}

function isCloudflareBlockedDoc(doc) {
    if (!doc) return false;

    var titleEl = selFirst(doc, "title");
    var title = titleEl ? titleEl.text().toLowerCase() : "";
    if (title.indexOf("attention required") !== -1) return true;

    var bodyText = "";
    try { bodyText = (doc.text() || "").toLowerCase(); } catch (e) { bodyText = ""; }

    return bodyText.indexOf("sorry, you have been blocked") !== -1
        || bodyText.indexOf("you are unable to access") !== -1
        || bodyText.indexOf("cloudflare ray id") !== -1;
}

function fetchRetry(url) {
    var res = fetch(url, FETCH_OPTIONS);
    if (!res) return res;
    if (!res.ok && !(res.status >= 400 && res.status < 500)) {
        res = fetch(url, FETCH_OPTIONS);
    }
    return res;
}

function loadDoc(pageUrl) {
    LAST_LOAD_ERROR = "";
    var blockedMessage = "";

    var res = fetchRetry(pageUrl);
    if (res && res.ok) {
        var doc = res.html();
        if (doc && !isCloudflareBlockedDoc(doc)) return doc;
        if (doc && isCloudflareBlockedDoc(doc)) {
            blockedMessage = "Site chặn truy cập bởi Cloudflare: " + pageUrl;
        }
    }

    if (res && (res.status === 403 || res.status === 429)) {
        blockedMessage = "Site chặn truy cập (HTTP " + res.status + "): " + pageUrl;
    }

    if (typeof Engine !== "undefined" && Engine && typeof Engine.newBrowser === "function") {
        var browser = Engine.newBrowser();
        try {
            var browserDoc = browser.launch(pageUrl, BROWSER_TIMEOUT);
            if (browserDoc && !isCloudflareBlockedDoc(browserDoc)) return browserDoc;
            if (browserDoc && isCloudflareBlockedDoc(browserDoc)) {
                blockedMessage = "Site chặn truy cập bởi Cloudflare: " + pageUrl;
            }
        } catch (e) {
            if (!blockedMessage) blockedMessage = "Không tải được trang: " + pageUrl;
        } finally {
            try { browser.close(); } catch (e2) {}
        }
    }

    return setLoadError(blockedMessage || "Không tải được trang: " + pageUrl);
}

function extractCover(el) {
    var imgEl = selFirst(el, "img[data-src], img[data-lazy-src], img[src]");
    if (imgEl) {
        var src = imgEl.attr("data-src") || imgEl.attr("data-lazy-src") || imgEl.attr("src") || "";
        if (src && src.indexOf("data:") !== 0) {
            if (src.charAt(0) === 47) src = BASE_URL + src;
            return src;
        }
    }
    return "";
}

var _cachedNonce = "";

function decodeB64Es5(s) {
    if (!s) return "";
    if (typeof atob === "function") {
        try { return atob(s); } catch (e) {}
    }
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    var out = "", buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i);
        if (c === "=") break;
        var idx = chars.indexOf(c);
        if (idx < 0) continue;
        buf = (buf << 6) | idx;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            out += String.fromCharCode((buf >> bits) & 255);
        }
    }
    return out;
}

function getNonce() {
    if (_cachedNonce) return _cachedNonce;
    var doc = loadDoc(BASE_URL + "/truyen-han-quoc/");
    if (!doc) return "";
    var el = selFirst(doc, "input[name=kr_nonce]");
    if (el) {
        _cachedNonce = el.attr("value") || "";
        if (_cachedNonce) return _cachedNonce;
    }
    var scripts = doc.select("script");
    for (var i = 0; i < scripts.size(); i++) {
        var sc = scripts.get(i);
        var src = sc.attr("src") || "";
        var txt = "";
        if (src.indexOf("data:text/javascript;base64,") === 0) {
            txt = decodeB64Es5(src.slice("data:text/javascript;base64,".length));
        } else {
            txt = sc.html() || "";
        }
        if (txt.indexOf("kr_fetch_novels") !== -1) {
            var m = /NONCE\s*=\s*["']([^"']+)["']/.exec(txt);
            if (m && m[1]) {
                _cachedNonce = m[1];
                return _cachedNonce;
            }
        }
    }
    return "";
}

function lnkStripAccents(str) {
    return String(str || "").toLowerCase()
        .replace(/[\u00e0\u00e1\u1ea1\u1ea3\u00e3\u00e2\u1ea7\u1ea5\u1ead\u1ea9\u1eab\u0103\u1eb1\u1eaf\u1eb7\u1eb3\u1eb5]/g, "a")
        .replace(/[\u00e8\u00e9\u1eb9\u1ebb\u1ebd\u00ea\u1ec1\u1ebf\u1ec7\u1ec3\u1ec5]/g, "e")
        .replace(/[\u00ec\u00ed\u1ecb\u1ec9\u0129]/g, "i")
        .replace(/[\u00f2\u00f3\u1ecd\u1ecf\u00f5\u00f4\u1ed3\u1ed1\u1ed9\u1ed5\u1ed7\u01a1\u1edd\u1edb\u1ee3\u1edf\u1ee1]/g, "o")
        .replace(/[\u00f9\u00fa\u1ee5\u1ee7\u0169\u01b0\u1eeb\u1ee9\u1ef1\u1eed\u1eef]/g, "u")
        .replace(/[\u1ef3\u00fd\u1ef5\u1ef7\u1ef9]/g, "y")
        .replace(/\u0111/g, "d");
}

function fetchJsonList(path) {
    LAST_LOAD_ERROR = "";
    var res = fetchRetry(BASE_URL + path);
    if (!res || !res.ok) {
        setLoadError("Không tải được dữ liệu: " + BASE_URL + path);
        return [];
    }
    try {
        var data = res.json();
        return Array.isArray(data) ? data : [];
    } catch (e) {
        setLoadError("Dữ liệu JSON không hợp lệ");
        return [];
    }
}

function mapJsonItem(it) {
    if (!it) return null;
    var title = String(it.title || it.name || "").trim();
    var link = String(it.link || "").trim();
    if (!title || !link) return null;
    var cover = String(it.real_cover || it.image || "").trim();
    if (cover && cover.charAt(0) === "/") cover = BASE_URL + cover;
    return {
        name: title,
        link: link,
        host: HOST,
        cover: cover,
        description: it.tac_gia ? String(it.tac_gia) : ""
    };
}

function getAllNovelsJson() {
    var bxh = fetchJsonList("/wp-content/uploads/bxh_truyen.json");
    var latest = fetchJsonList("/wp-content/uploads/truyen_moi_cap_nhat.json");
    var merged = [];
    var seen = {};
    for (var i = 0; i < latest.length; i++) {
        var l = latest[i];
        if (l && l.link && !seen[l.link]) {
            seen[l.link] = true;
            merged.push(l);
        }
    }
    for (var j = 0; j < bxh.length; j++) {
        var b = bxh[j];
        if (b && b.link && !seen[b.link]) {
            seen[b.link] = true;
            merged.push(b);
        }
    }
    return merged;
}

function paginateItems(arr, page, perPage) {
    var p = parseInt(page, 10) || 1;
    var n = perPage || 20;
    var start = (p - 1) * n;
    var slice = arr.slice(start, start + n);
    var out = [];
    for (var i = 0; i < slice.length; i++) {
        var mapped = mapJsonItem(slice[i]);
        if (mapped) out.push(mapped);
    }
    var hasNext = start + n < arr.length;
    return { items: out, next: hasNext ? String(p + 1) : null };
}

function fetchNovelsList(sort, page) {
    if (sort === "updated") {
        var latest = fetchJsonList("/wp-content/uploads/truyen_moi_cap_nhat.json");
        if (latest.length > 0) return paginateItems(latest, page, 24);
    }
    var all = fetchJsonList("/wp-content/uploads/bxh_truyen.json");
    if (sort === "alphabet") {
        all = all.slice().sort(function(a, b) {
            return String(a.title || "").localeCompare(String(b.title || ""));
        });
    } else if (sort === "views_all") {
        all = all.slice().sort(function(a, b) {
            return (b.views_all || 0) - (a.views_all || 0);
        });
    }
    return paginateItems(all, page, 20);
}

function searchNovelsJson(keyword, page) {
    var q = lnkStripAccents(String(keyword || "").trim());
    if (!q) return { items: [], next: null };
    var all = getAllNovelsJson();
    var matched = [];
    for (var i = 0; i < all.length; i++) {
        var it = all[i];
        var t = lnkStripAccents(it.title || it.name || "");
        if (t.indexOf(q) !== -1) matched.push(it);
    }
    return paginateItems(matched, page, 20);
}

function genreNovelsJson(slug, page) {
    var s = String(slug || "").toLowerCase().trim();
    var all = fetchJsonList("/wp-content/uploads/bxh_truyen.json");
    var matched = [];
    for (var i = 0; i < all.length; i++) {
        var it = all[i];
        var tags = it.tags_info || [];
        for (var j = 0; j < tags.length; j++) {
            var link = String((tags[j] && tags[j].link) || "").toLowerCase();
            var name = lnkStripAccents((tags[j] && tags[j].name) || "").replace(/\s+/g, "-");
            if (link.indexOf("/" + s + "/") !== -1 || name === s) {
                matched.push(it);
                break;
            }
        }
    }
    return paginateItems(matched, page, 20);
}

function searchAjax(keyword, page) {
    var r = searchNovelsJson(keyword, page);
    return {
        success: true,
        items: r.items.map(function(x) { return { title: x.name, link: x.link, cover: x.cover }; })
    };
}

function parseCards(doc) {
    var result = [];
    var seen = {};

    var cards = doc.select("article.kr-card");

    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);

        var titleA = selFirst(card, ".kr-card__title a[href]");
        if (!titleA) continue;

        var href = titleA.attr("href") || "";
        if (!href || href.indexOf("/the-loai/") !== -1) continue;

        var title = titleA.text().trim();
        if (!title || seen[href]) continue;
        seen[href] = true;

        var cover = extractCover(card);

        result.push({
            name: title,
            link: href,
            host: HOST,
            cover: cover
        });
    }

    return result;
}
