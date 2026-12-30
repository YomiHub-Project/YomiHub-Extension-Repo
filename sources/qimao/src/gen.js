function execute(url, page) {
    if (!page) page = '1';
    var q = '';
    if (url && url !== 'a-a-a') {
        if (url.indexOf('=') >= 0) q = '&' + String(url).replace(/^[?&]+/, '');
        else if (url === '1-a-a') q = '&category=1';
        else if (url === '0-a-a') q = '&category=0';
    }
    var response = fetch('https://www.wtzw.com/shuku.html?p=' + page + q);
    if (response.ok) {
        var doc = response.html();
        var rows = doc.select('table tr');
        var data = [];
        for (var i = 0; i < rows.size(); i++) {
            var row = rows.get(i);
            var tds = row.select('td');
            if (tds.size() < 4) continue;
            var a = tds.get(1).select('a').first();
            if (!a) continue;
            var href = a.attr('href') || '';
            if (href.indexOf('/book/') < 0) continue;
            var m = /\/book\/(\d+)/.exec(href);
            var bid = m ? m[1] : '';
            var cover = bid ? ('https://cdn.qimao.com/bookimg/zww/upload/readerCover/75/' + bid + '.jpg') : '';
            var author = tds.get(3).text().trim();
            var kind = tds.size() > 5 ? tds.get(5).text().trim() : '';
            data.push({
                name: a.text().trim(),
                link: 'https://www.wtzw.com' + href,
                cover: cover,
                description: [author, kind].filter(Boolean).join(' — '),
                host: 'https://www.wtzw.com'
            });
        }
        var hasNext = doc.select('.w_page a.next').size() > 0;
        var next = hasNext ? String(parseInt(page, 10) + 1) : '';
        return Response.success(data, next);
    }
    return null;
}
