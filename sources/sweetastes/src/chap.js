load('config.js');
load('lib_common.js');
load('lib_generic.js');
var __iconMap = null;
function getIconMap() {
    if (__iconMap) return __iconMap;
    var r = C.get(BASE_URL + '/Content/icon.css', G.req);
    if (!r || !r.ok) return null;
    var css = r.text() || '';
    var map = {};
    var re = /\.(icon-\d+):before\s*\{\s*content:\s*"\\([0-9a-fA-F]+)"/g;
    var m;
    while ((m = re.exec(css)) !== null) {
        map[m[1]] = String.fromCharCode(parseInt(m[2], 16));
    }
    __iconMap = map;
    return map;
}
function execute(url) {
    var r = C.check(C.get(url, G.req), url);
    var body = r.text() || '';
    var doc = Html.parse(body, url);
    var el = doc.select(G.content || '#novelcontent').first();
    if (!el) {
        return Response.error('Không tìm thấy nội dung (có thể là chương VIP cần đăng nhập tại ' + BASE_URL + ').');
    }
    var html = el.html() || '';
    if (html.indexOf('icon-') !== -1) {
        var map = getIconMap();
        if (map) {
            html = html.replace(/<i[^>]*class=["']?(icon-\d+)["']?[^>]*><\/i>/gi, function (_, k) {
                return map[k] || '';
            });
        }
    }
    var decodedEl = Html.parse('<div id="nc">' + html + '</div>', url).select('#nc').first();
    var out = C.cleanContent(decodedEl);
    if (!String(out).replace(/<[^>]+>|&nbsp;|\s/g, '')) return Response.error('CHƯƠNG KHOÁ: trang ' + BASE_URL + ' chỉ mở chương này cho tài khoản đã đăng nhập hoặc trả phí. Các chương không có dấu 🔒 vẫn đọc bình thường.');
    return Response.success(out, X.pick(doc, 'h1 || title'));
}
