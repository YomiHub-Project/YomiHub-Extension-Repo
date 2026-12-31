load("config.js");

function parseActionJson(body) {
    var lines = String(body || "").split(/\r?\n/);
    var i;
    for (i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.indexOf("1:") === 0) {
            try {
                return JSON.parse(line.substring(2));
            } catch (e) {}
        }
    }
    return null;
}

function parseFallbackChapters(doc, slug) {
    var els = doc.select("a[href*='/chuong-']");
    var seen = {};
    var out = [];
    var i;
    for (i = 0; i < els.size(); i++) {
        var a = els.get(i);
        var href = a.attr("href") || "";
        var m = /\/truyen\/([^\/?#]+)\/(chuong-[0-9a-zA-Z._-]+)/i.exec(href);
        if (!m) continue;
        if (slug && m[1] !== slug) continue;
        var fullUrl = BASE_URL + "/truyen/" + m[1] + "/" + m[2];
        if (seen[fullUrl]) continue;
        seen[fullUrl] = true;
        var name = cleanText(a.text()) || m[2];
        var lowerName = name.toLowerCase();
        if (lowerName === "đọc từ đầu" || lowerName === "đọc ngay") continue;
        var numMatch = /chuong-(\d+)/i.exec(m[2]);
        var num = numMatch ? parseInt(numMatch[1], 10) : i;
        out.push({ name: name, url: fullUrl, host: BASE_URL, num: num });
    }
    out.sort(function (a, b) { return a.num - b.num; });
    var result = [];
    for (i = 0; i < out.length; i++) {
        result.push({ name: out[i].name, url: out[i].url, host: out[i].host });
    }
    return result;
}

function execute(url) {
    var storyUrl = normalizeStoryUrl(url);
    var slug = extractBookSlug(storyUrl);
    if (!slug) {
        return Response.error("Không xác định được đường dẫn truyện.");
    }

    var res = fetch(storyUrl, { headers: FETCH_HEADERS });
    if (!res || !res.ok) {
        var st = res ? res.status : 0;
        return Response.error("KẾT NỐI: Không tải được trang truyện Bạch Ngọc Sách (HTTP " + st + ").");
    }
    var html = res.text() || "";
    var bookId = extractBookId(html, slug);

    if (bookId) {
        var actionId = discoverTocActionId(html);
        var chapters = [];
        var actionOk = false;
        var page = 1;
        var maxPages = 5;
        var keepGoing = true;

        while (keepGoing && page <= maxPages) {
            var aRes = fetch(storyUrl, {
                method: "POST",
                headers: {
                    "User-Agent": FETCH_HEADERS["User-Agent"],
                    "Accept": "text/x-component",
                    "Content-Type": "text/plain;charset=UTF-8",
                    "Origin": BASE_URL,
                    "Referer": storyUrl,
                    "Next-Action": actionId
                },
                body: JSON.stringify([{ bookId: bookId, limit: 10000, page: page, isNew: false }])
            });
            if (!aRes || !aRes.ok) break;
            var payload = parseActionJson(aRes.text());
            if (!payload || !payload.data) break;
            actionOk = true;
            if (!payload.data.length) break;

            var i;
            for (i = 0; i < payload.data.length; i++) {
                var item = payload.data[i];
                var num = item.number;
                if (num === undefined || num === null) continue;
                chapters.push({
                    name: cleanText(item.name || ("Chương " + num)),
                    url: BASE_URL + "/truyen/" + slug + "/chuong-" + num,
                    host: BASE_URL,
                    pay: Boolean((item.price && item.price > 0) || item.isLock)
                });
            }

            if (payload.meta && payload.meta.hasNextPage) {
                page++;
            } else {
                keepGoing = false;
            }
        }

        if (chapters.length > 0 || actionOk) {
            return Response.success(chapters);
        }
    }

    var doc = Html.parse(html);
    var fallback = parseFallbackChapters(doc, slug);
    if (fallback.length > 0) {
        return Response.success(fallback);
    }
    return Response.error("Không tải được mục lục chương từ Bạch Ngọc Sách.");
}
