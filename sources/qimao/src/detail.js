load('crypto.js');
function execute(url) {
    if (/^https?:\/\/(?:www\.)?wtzw\.com\/book\//i.test(String(url))) {
        var r = fetch(url);
        if (!r.ok) return Response.error('HTTP ' + r.status);
        var doc = r.html();
        var name = doc.select('.li_tit h1 a').text().trim() || doc.select('h1').text().trim();
        var cover = doc.select('.w_pic img').attr('src') || '';
        if (cover.indexOf('//') === 0) cover = 'https:' + cover;
        var author = doc.select('.authorIntro .sName').text().trim();
        var status = doc.select('.li_tit .tag').text().trim();
        var desc = doc.select('.tab-plugin-con .con').first() ? doc.select('.tab-plugin-con .con').first().text().trim() : '';
        var cat = doc.select('.w_path').text().replace(/\s+/g, ' ').trim();
        return Response.success({
            name: name,
            cover: cover,
            author: author,
            description: desc || cat,
            detail: [status ? 'Trạng thái: ' + status : '', cat].filter(Boolean).join(' | '),
            ongoing: status !== '已完结',
            host: 'https://www.wtzw.com'
        });
    }
    var uid = String(url).match(/\d+/);
    var sign = CryptoJS.MD5('id=' + uid + 'd3dGiJc651gSQ8w1');
    var response = fetch('https://api-bc.wtzw.com/api/v5/book/detail?id=' + uid + '&sign=' + sign, {
        method: 'GET',
        headers: {
            'platform': 'android',
            'app-version': '71900',
            'application-id': 'com.kmxs.reader',
            'sign': String(CryptoJS.MD5('app-version=71900application-id=com.kmxs.readerplatform=androidd3dGiJc651gSQ8w1')),
            'user-agent': 'webviewversion/0'
        }
    });
    var b = response.json().data.book;
    return Response.success({
        name: b.title,
        cover: b.thumb_image_link,
        author: b.author || b.author_uid,
        description: b.intro,
        detail: b.latest_chapter_title,
        ongoing: b.is_over == 0,
        host: 'https://api-bc.wtzw.com'
    });
}
