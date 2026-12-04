load('crypto.js');
function execute(key, page) {
    if (!page) page = '1';
    var sign = CryptoJS.MD5('wd=' + key + 'd3dGiJc651gSQ8w1');
    var response = fetch('https://api-bc.wtzw.com/api/v7/search/words?wd=' + encodeURI(key) + '&sign=' + sign, {
        method: 'GET',
        headers: {
            'platform': 'android',
            'app-version': '71900',
            'application-id': 'com.kmxs.reader',
            'sign': String(CryptoJS.MD5('app-version=71900application-id=com.kmxs.readerplatform=androidd3dGiJc651gSQ8w1')),
            'user-agent': 'webviewversion/0'
        }
    });
    var data = [];
    var j = response.json();
    var books = (j && j.data && j.data.books) || [];
    books.filter(function (b) { return b.show_type != 4 && b.show_type != 2; }).forEach(function (b) {
        data.push({
            name: String(b.original_title || b.title || '').replace(/<[^>]+>/g, '').trim(),
            link: 'https://api-bc.wtzw.com/book/' + b.id,
            cover: b.image_link || '',
            description: String(b.original_author || b.author || '').trim(),
            host: 'https://api-bc.wtzw.com'
        });
    });
    return Response.success(data);
}
