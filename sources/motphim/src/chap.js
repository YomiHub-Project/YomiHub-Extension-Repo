load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.1: mỗi tập có nhiều server (/xem-phim/<phim>/tap-N-sv-K/), mỗi trang server chứa một iframe embed.
function execute(url) {
    var out = [], seen = {};
    var doc = C.html(url, G.req);
    var add = function (d, title) {
        var f = d.select('iframe[src], iframe[data-src]').first();
        var s = f ? (f.attr('src') || f.attr('data-src')) : '';
        if (s && !seen[s]) { seen[s] = 1; out.push({ title: title, data: C.fix(s) }); }
    };
    add(doc, 'Server 1');
    var base = String(url).replace(/-sv-\d+\/?$/, '');
    var links = doc.select('a[href*="/xem-phim/"]');
    var n = 1;
    for (var i = 0; i < links.size() && n < 4; i++) {
        var h = C.fix(links.get(i).attr('href'));
        if (h.replace(/-sv-\d+\/?$/, '') !== base || h.replace(/\/$/, '') === String(url).replace(/\/$/, '') || seen['p' + h]) continue;
        seen['p' + h] = 1; n++;
        try { add(C.html(h, G.req), 'Server ' + n); } catch (e) { }
    }
    return Response.success(out.length ? out : [{ title: 'Server', data: url }]);
}
