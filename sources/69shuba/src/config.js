var BASE_URL = 'https://www.69shuba.com';
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ''); } catch (e) {}
let SESSION_COOKIE = '';
try { if (CONFIG_COOKIE) SESSION_COOKIE = CONFIG_COOKIE; } catch (e) {}

var HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Referer": BASE_URL + "/",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7"
};
if (SESSION_COOKIE) {
    HEADERS["Cookie"] = SESSION_COOKIE;
}

function fetchDoc(url) {
    let response = fetch(url, { headers: HEADERS });
    if (!response) throw new Error('HTTP 0 ' + url);
    if (response.ok) {
        let html = response.text('gbk') || '';
        if (/cf_chl|challenge-platform|Just a moment|Attention Required|cf-turnstile|Please complete human verification/i.test(html.slice(0, 20000))) {
            throw new Error('CLOUDFLARE: trang ' + BASE_URL + ' yêu cầu xác minh. Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.');
        }
        return Html.parse(html, url);
    }
    let errTxt = '';
    try { errTxt = (response.text() || '').slice(0, 20000); } catch (e) {}
    if (response.status === 403 || response.status === 503 || response.status === 429 || /cf_chl|challenge-platform|Just a moment|Attention Required|cf-turnstile|Please complete human verification/i.test(errTxt)) {
        throw new Error('CLOUDFLARE: trang ' + BASE_URL + ' yêu cầu xác minh. Mở nguồn bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.');
    }
    throw new Error('HTTP ' + response.status + ' ' + url);
}

function tidy(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
}

function fullUrl(path) {
    if (!path) return '';
    if (path.indexOf('http') === 0) return path;
    if (path.indexOf('//') === 0) return 'https:' + path;
    return BASE_URL + (path.charAt(0) === '/' ? '' : '/') + path;
}

// aliases for backward compat with other scripts
var cleanText = tidy;
var absoluteUrl = fullUrl;
