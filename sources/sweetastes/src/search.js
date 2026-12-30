load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
    if (C.isUrl(key)) {
        var p = C.page(page);
        var u = String(key);
        var tid = (/tid=([^&]+)/.exec(u) || [])[1] || '';
        var cid = (/cid=(\d+)/.exec(u) || [])[1] || '0';
        var scid = (/scid=(\d+)/.exec(u) || [])[1] || '0';
        var d = C.json(BASE_URL + '/api/book/list', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'Referer': BASE_URL + '/library',
                'Origin': BASE_URL,
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: 'pi=' + p + '&ps=20&tagid=' + C.enc(tid) + '&serial=-1&pcateid=' + cid + '&cateid=' + scid + '&sort=0&isvip=-1&sex=0&audio=0'
        });
        var arr = (d && d.data) || [];
        var out = [];
        for (var i = 0; i < arr.length; i++) {
            var b = arr[i];
            if (!b || !b.id || !b.name) continue;
            var desc = (b.authorname ? String(b.authorname).trim() + ' — ' : '') + String(b.sharetext || b.intro || '').replace(/\s+/g, ' ').trim();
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
    return X.search(key, page);
}
