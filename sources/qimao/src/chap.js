load('crypto.js');
function execute(url) {
    if (String(url).indexOf('wtzw.com/chapter/') >= 0) {
        var r = fetch(url);
        if (!r.ok) return Response.error('HTTP ' + r.status);
        var doc = r.html();
        var el = doc.select('#read_page').first();
        if (!el) return Response.error('Không tìm thấy nội dung (có thể là chương VIP cần đăng nhập tại www.wtzw.com)');
        el.select('script, style').remove();
        var html = el.html() || '';
        if (!html.trim()) return Response.error('Chương VIP cần đăng nhập tại www.wtzw.com');
        return Response.success(html);
    }
    var nurl = String(url).replace('https://api-bc.wtzw.com/', '');
    var sign = CryptoJS.MD5(nurl.replace('&', '') + 'd3dGiJc651gSQ8w1');
    var response = fetch('https://api-ks.wtzw.com/api/v1/chapter/content?' + nurl + '&sign=' + sign, {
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
    var txt = CryptoJS.enc.Base64.parse(j.data.content).toString();
    var iv = txt.slice(0, 32);
    var content = decrypt(txt.slice(32), iv).trim().replace(/\n/g, '<br>');
    return Response.success(content);
}
var decrypt = function (data, iv) {
    var key = CryptoJS.enc.Hex.parse('32343263636238323330643730396531');
    iv = CryptoJS.enc.Hex.parse(iv);
    var HexStr = CryptoJS.enc.Hex.parse(data);
    var Base64Str = CryptoJS.enc.Base64.stringify(HexStr);
    var decrypted = CryptoJS.AES.decrypt(Base64Str, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
};
