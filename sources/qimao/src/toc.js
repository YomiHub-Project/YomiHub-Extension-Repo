load('crypto.js');
function execute(url) {
    if (/^https?:\/\/(?:www\.)?wtzw\.com\/book\//i.test(String(url))) {
        var r = fetch(url);
        if (!r.ok) return Response.error('HTTP ' + r.status);
        var doc = r.html();
        var links = doc.select('.chapterList ul.w_ulTxt li a');
        var out = [];
        for (var i = 0; i < links.size(); i++) {
            var a = links.get(i);
            var href = a.attr('href') || '';
            if (!href) continue;
            var vip = a.select('.w_icon_vip').size() > 0;
            a.select('i').remove();
            out.push({
                name: a.text().trim(),
                url: href.indexOf('http') === 0 ? href : ('https://www.wtzw.com' + href),
                pay: vip,
                host: 'https://www.wtzw.com'
            });
        }
        return Response.success(out);
    }
    var uid = String(url).match(/\d+/);
    var sign = CryptoJS.MD5('id=' + uid + 'd3dGiJc651gSQ8w1');
    var response = fetch('https://api-ks.wtzw.com/api/v1/chapter/chapter-list?id=' + uid + '&sign=' + sign, {
        method: 'GET',
        headers: {
            'platform': 'android',
            'app-version': '71900',
            'application-id': 'com.kmxs.reader',
            'sign': String(CryptoJS.MD5('app-version=71900application-id=com.kmxs.readerplatform=androidd3dGiJc651gSQ8w1')),
            'user-agent': 'webviewversion/0'
        }
    });
    var j = response.json();
    var list = [];
    j.data.chapter_lists.forEach(function (chapter) {
        list.push({
            name: chapter.title,
            url: 'chapterId=' + chapter.id + '&id=' + uid,
            host: 'https://api-bc.wtzw.com'
        });
    });
    return Response.success(list);
}
