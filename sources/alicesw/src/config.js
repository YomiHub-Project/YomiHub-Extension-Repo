let BASE_URL = 'https://www.alicesw.com';
try {
    if (CONFIG_URL) {
        BASE_URL = String(CONFIG_URL).replace(/\/+$/, '');
    }
} catch (error) {
}

const DESKTOP_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36';

function httpGet(url, options) {
    options = options || {};
    const headers = options.headers || {};
    headers['User-Agent'] = DESKTOP_UA;
    if (!headers['Referer']) headers['Referer'] = BASE_URL + '/';
    options.headers = headers;
    return fetch(url, options);
}

function absoluteUrl(url) {
    if (!url) return "";
    url = String(url).trim();
    if (url.indexOf("http") === 0) return url;
    if (url.indexOf("//") === 0) return "https:" + url;
    return BASE_URL + (url.charAt(0) === "/" ? "" : "/") + url;
}

function fetchJson(url) {
    let res = httpGet(absoluteUrl(url), {
        headers: { 'Accept': 'application/json' }
    });
    if (!res || !res.ok) return null;
    try {
        return res.json();
    } catch (e) {
        return null;
    }
}

function mapBooks(books) {
    let data = [];
    if (!books || !books.length) return data;
    for (let i = 0; i < books.length; i++) {
        let b = books[i];
        if (!b || !b.book_no || !b.title) continue;
        let parts = [];
        if (b.author && b.author.pen_name) parts.push(b.author.pen_name);
        if (b.category && b.category.name) parts.push(b.category.name);
        if (b.word_count) parts.push((Math.round(b.word_count / 1000) / 10) + "万字");
        data.push({
            name: String(b.title).trim(),
            cover: b.cover_url ? absoluteUrl(b.cover_url) : "",
            link: BASE_URL + "/books/" + b.book_no,
            description: parts.join(" | "),
            host: BASE_URL
        });
    }
    return data;
}

try {
    if (typeof fetch === 'function' && typeof fetch.__uaPatched === 'undefined') {
        const __origFetch = fetch;
        const patched = function (url, options) {
            options = options || {};
            const headers = options.headers || {};
            headers['User-Agent'] = DESKTOP_UA;
            options.headers = headers;
            return __origFetch(url, options);
        };
        patched.__uaPatched = true;
        fetch = patched;
    }
} catch (e) {
}
