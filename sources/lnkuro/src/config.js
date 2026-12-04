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

function fetchNovelsAjax(params) {
    LAST_LOAD_ERROR = "";
    var nonce = getNonce();
    if (!nonce) {
        setLoadError("Không lấy được nonce tải danh sách truyện");
        return null;
    }
    var buildBody = function (n) {
        var parts = [
            "action=kr_fetch_novels",
            "nonce=" + encodeURIComponent(n),
            "page=" + encodeURIComponent(String(params.page || 1)),
            "per_page=" + encodeURIComponent(String(params.per_page || 12)),
            "sort=" + encodeURIComponent(String(params.sort || "updated")),
            "status=" + encodeURIComponent(String(params.status || "all"))
        ];
        if (params.q) parts.push("q=" + encodeURIComponent(String(params.q)));
        return parts.join("&");
    };
    var postOpts = function (body) {
        return {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "User-Agent": FETCH_HEADERS["User-Agent"],
                "Referer": BASE_URL + "/truyen-han-quoc/"
            },
            body: body
        };
    };
    var res = fetch(BASE_URL + "/wp-admin/admin-ajax.php", postOpts(buildBody(nonce)));
    if (!res || !res.ok) {
        _cachedNonce = "";
        nonce = getNonce();
        if (!nonce) return null;
        res = fetch(BASE_URL + "/wp-admin/admin-ajax.php", postOpts(buildBody(nonce)));
        if (!res || !res.ok) {
            setLoadError("Không tải được danh sách truyện: " + BASE_URL + "/wp-admin/admin-ajax.php");
            return null;
        }
    }
    try { return res.json(); } catch (e) {
        setLoadError("Dữ liệu phản hồi không hợp lệ");
        return null;
    }
}

function searchAjax(keyword, page) {
    return fetchNovelsAjax({ q: keyword, page: page || 1, per_page: 12 });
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
