load('bypass.js');
load('config.js');

function execute(key, page) {
    key = ((key || '') + '').trim();
    if (!key) return Response.success([], null);

    page = page ? (page + '') : '1';
    var url = BASE_URL + '/tim-kiem/trang-' + page + '?q=' + encodeURIComponent(key);
    var data = [];
    var next = null;
    try {
        var res = fetch(url, {
            headers: {
                'Referer': BASE_URL + '/tim-kiem?q=' + encodeURIComponent(key),
                'User-Agent': UserAgent.android()
            }
        });
        if (res && res.ok) {
            var doc = bypass(url, res.html());
            if (doc) {
                data = parseSearchItems(doc);
                next = parseNextPage(doc, page);
            }
        }
    } catch (e) {}

    // 0.1.2: trang /tim-kiem trả 200 nhưng thân RỖNG khi chưa có phiên (log YomiHub 10/12: TimeoutException,
    // run-tests 13/12: "0 items"). Ô tìm kiếm của chính trang dùng POST /frontend/search/search (không cần phiên)
    // → dùng làm dự phòng cho trang 1.
    if (!data.length && page === '1') data = ajaxSearch(key);
    // 0.1.4: máy chủ coi "d" khác "đ" ("vo luyen dinh phong" → 0, "vo luyen đinh phong" → đúng truyện) → thử đổi d đầu từ.
    if (!data.length && page === '1' && /(^|\s)d/i.test(key)) data = ajaxSearch(key.replace(/(^|\s)d/gi, '$1đ'));
    // Tên romaji dài thường không khớp (truyện lưu theo tên Việt): thử cụm ngắn hơn — từ dài nhất, rồi 2 từ đầu.
    if (!data.length && page === '1') {
        var words = key.replace(/[!?:;,.'"()\[\]~-]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1; });
        if (words.length > 1) {
            var longest = words.slice().sort(function (a, b) { return b.length - a.length; })[0];
            var tries = [longest, words.slice(0, 2).join(' ')];
            for (var t = 0; t < tries.length && !data.length; t++) {
                if (tries[t] && tries[t].length >= 4 && tries[t] !== key) data = ajaxSearch(tries[t]);
            }
        }
    }
    return Response.success(data, data.length ? next : null);
}

function ajaxSearch(key) {
    var data = [];
    try {
        var res = fetch(BASE_URL + '/frontend/search/search', {
            method: 'POST',
            headers: {
                'User-Agent': UserAgent.android(),
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest',
                'Referer': BASE_URL + '/'
            },
            body: 'search=' + encodeURIComponent(key) + '&type=0'
        });
        if (!res || !res.ok) return data;
        var doc = Html.parse(res.text(), BASE_URL + '/');
        var items = doc.select('li > a[href*="/truyen-tranh/"]');
        var seen = {};
        for (var i = 0; i < items.size(); i++) {
            var a = items.get(i);
            var link = normalizeUrl(a.attr('href') + '');
            if (!link || seen[link]) continue;
            var nameEl = a.select('.search_info .name').first();
            var name = cleanText(nameEl ? nameEl.text() + '' : a.text() + '');
            if (!name) continue;
            var img = a.select('.search_avatar img').first();
            var other = a.select('.search_info .name_other').first();
            var ps = a.select('.search_info p');
            var chapter = ps.size() ? cleanText(ps.get(ps.size() - 1).text() + '') : '';
            seen[link] = true;
            data.push({
                name: name,
                link: link,
                description: [other ? cleanText(other.text() + '') : '', chapter].filter(function (x) { return x; }).join(' · '),
                cover: img ? normalizeUrl(firstAttr(img, ['src', 'data-fb', 'data-src', 'data-ni'])) : '',
                host: BASE_URL
            });
        }
    } catch (e) {}
    return data;
}

function parseSearchItems(doc) {
    var data = [];
    var seen = {};
    var items = doc.select('#main_homepage .list_grid li');
    for (var i = 0; i < items.size(); i++) {
        var item = items.get(i);
        var linkEl = item.select('.book_name a[href]').first();
        if (!linkEl) continue;

        var link = normalizeUrl(linkEl.attr('href') + '');
        if (!link || seen[link]) continue;

        var name = cleanText(linkEl.text() + '');
        if (!name) continue;

        var img = item.select('.book_avatar img').first();
        var cover = img ? normalizeUrl(firstAttr(img, ['src', 'data-src', 'data-original', 'data-fb', 'data-ni'])) : '';
        var chapter = cleanText(item.select('.last_chapter').first().text() + '');
        var otherName = cleanText(item.select('.more-info .title-more-other').first().text() + '');
        var excerpt = cleanText(item.select('.more-info .excerpt').first().text() + '');

        var desc = [];
        if (otherName) desc.push(otherName);
        if (chapter) desc.push(chapter);
        if (excerpt) desc.push(excerpt);

        seen[link] = true;
        data.push({
            name: name,
            link: link,
            description: desc.join(' · '),
            cover: cover,
            host: BASE_URL
        });
    }
    return data;
}

function parseNextPage(doc, page) {
    var current = parseInt(page || '1', 10);
    if (isNaN(current)) current = 1;

    var links = doc.select('.page_redirect a[href]');
    var next = null;
    for (var i = 0; i < links.size(); i++) {
        var href = (links.get(i).attr('href') || '') + '';
        var match = href.match(/\/tim-kiem\/trang-(\d+)/);
        if (!match || !match[1]) continue;
        var value = parseInt(match[1], 10);
        if (!isNaN(value) && value > current && (next === null || value < next)) next = value;
    }
    return next !== null ? String(next) : null;
}

function firstAttr(el, names) {
    for (var i = 0; i < names.length; i++) {
        var value = (el.attr(names[i]) || '') + '';
        if (value && value.indexOf('data:image/') !== 0) return value;
    }
    return '';
}

function normalizeUrl(url) {
    url = ((url || '') + '').trim();
    if (!url) return '';
    if (url.indexOf('//') === 0) return 'https:' + url;
    if (/^https?:\/\//i.test(url)) return url;
    if (url.charAt(0) === '/') return BASE_URL + url;
    return BASE_URL + '/' + url;
}

function cleanText(text) {
    return ((text || '') + '').replace(/\s+/g, ' ').trim();
}
