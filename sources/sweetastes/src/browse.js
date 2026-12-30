load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
    var p = C.page(page);
    var pat = (G.tabs && G.tabs[input]) || input || '/api/book/RankList?pi={p}&ps=20&type=0';
    var sortM = /[?&]sort=(\d+)/.exec(pat);
    var typeM = /[?&]type=(\d+)/.exec(pat);
    var hdrs = {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Referer': BASE_URL + '/rank',
        'Origin': BASE_URL,
        'X-Requested-With': 'XMLHttpRequest'
    };
    var arr = [];
    var total = 0;
    try {
        var d = sortM
            ? C.json(BASE_URL + '/api/book/list', {
                method: 'POST',
                headers: hdrs,
                body: 'pi=' + p + '&ps=20&tagid=&serial=-1&pcateid=0&cateid=0&sort=' + sortM[1] + '&isvip=-1&sex=0&audio=0'
            })
            : C.json(BASE_URL + '/api/book/RankList', {
                method: 'POST',
                headers: hdrs,
                body: 'pi=' + p + '&ps=20&type=' + (typeM ? typeM[1] : '0')
            });
        arr = (d && d.data) || [];
        total = Number((d && d.total) || 0);
    } catch (e) {}
    var out = [];
    for (var i = 0; i < arr.length; i++) {
        var b = arr[i];
        if (!b || !b.id || !b.name) continue;
        var desc = (b.authorname ? String(b.authorname).trim() + ' — ' : '') + String(b.intro || b.sharetext || '').replace(/\s+/g, ' ').trim();
        out.push({
            name: String(b.name).trim(),
            link: BASE_URL + '/book/' + b.id,
            cover: C.fix(b.cover || ''),
            description: desc,
            host: BASE_URL
        });
    }
    if (out.length === 0 && p === 1) {
        var doc = C.html(BASE_URL + '/', G.req);
        var els = doc.select('a.plusBookRow, a.plusWideItem, a.plusCompactItem, a.plusRankItem');
        var seen = {};
        for (var j = 0; j < els.size(); j++) {
            var e = els.get(j);
            var href = e.attr('href') || '';
            if (!/\/book\/\d+/.test(href)) continue;
            var link = C.fix(href);
            if (seen[link]) continue;
            seen[link] = true;
            var title = e.select('strong').text().trim() || String(e.attr('title') || '').trim();
            if (!title) continue;
            var cover = C.img(e.select('img').first());
            var em = e.select('em').text().replace(/\s+/g, ' ').trim();
            out.push({
                name: title,
                link: link,
                cover: cover,
                description: em,
                host: BASE_URL
            });
        }
        return Response.success(out, '');
    }
    var hasNext = out.length >= 20 && (!total || p * 20 < total);
    return Response.success(out, C.next(hasNext, p));
}
