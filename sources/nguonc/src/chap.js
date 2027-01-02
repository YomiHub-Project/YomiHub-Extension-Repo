load('config.js');
load('lib_common.js');
load('lib_public.js');
// 0.1.5 (30/12/2026): trình phát embed*.streamc.xyz của NguonC trả "native_unsupported" cho mọi app ngoài trình duyệt.
// Phim được phát từ thư mục phim công khai khi có đúng phim, đúng tập.
function execute(url) {
    if (!url) return Response.error("Link trống");
    var m = /\/phim\/([^\/?#]+)(?:\?tap=([^&#]*))?/.exec(url);
    // tập lưu từ bản cũ chỉ còn link trình phát nhúng
    if (!m) return Response.success([{ title: "NguonC", data: url }]);
    var response = fetch(BASE_URL + "/api/film/" + m[1]);
    if (!response.ok) return Response.error("KẾT NỐI: NguonC trả HTTP " + response.status);
    var json = response.json(), movie = json.movie || (json.data && json.data.movie);
    if (!movie) return Response.error("Không tìm thấy dữ liệu phim");
    var names = [], servers = movie.episodes || [], cat = movie.category || {}, year = 0, anime = false;
    for (var i = 0; i < servers.length; i++) {
        var items = servers[i].items || servers[i].server_data || [];
        for (var k = 0; k < items.length; k++) names.push(String(items[k].name || ''));
    }
    for (var g in cat) {
        var name = String((cat[g].group || {}).name || ''), list = cat[g].list || [];
        for (var n = 0; n < list.length; n++) {
            if (/năm/i.test(name)) year = year || PUB.year(list[n].name);
            if (/hoạt hình|anime/i.test(list[n].name)) anime = true;
        }
    }
    var opt = PUB.span(names);
    opt.year = PUB.year(movie.year) || year;
    opt.anime = anime;
    var out = PUB.servers([movie.name, movie.original_name || movie.origin_name], m[2] ? decodeURIComponent(m[2]) : 'Full', opt);
    // 0.1.7.1: trang NguonC chỉ có một địa chỉ cho cả phim và luôn mở tập đầu ("?tap=" không có tác dụng), nên trang xem chỉ được làm máy chủ
    // dự phòng cho phim một tập; phim nhiều tập mà đưa trang này ra là phát nhầm tập.
    // 0.1.8: phim nhiều tập dùng trình phát web của KKPhim cho đúng tập đó (runtime/engine.js webPage).
    var one = names.filter(function (x, at) { return names.indexOf(x) === at; }).length === 1;
    if (one && /#web$/.test(url)) return Response.success(out.concat([{ title: 'NguonC (web)', data: 'yhweb:https://phim.nguonc.com/phim/' + m[1] }]));
    return PUB.reply(out);
}
