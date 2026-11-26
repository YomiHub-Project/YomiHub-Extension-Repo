load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
    var p = C.page(page);
    var pat = (G.tabs && G.tabs[input]) || input || '/api/book/RankList?pi={p}&ps=20&type=3';
    var d = C.json(X.url(pat, p, ''), G.req);
    var arr = (d && d.data) || [];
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
    var hasNext = out.length >= 20 && (!d.total || p * 20 < d.total);
    return Response.success(out, C.next(hasNext, p));
}
