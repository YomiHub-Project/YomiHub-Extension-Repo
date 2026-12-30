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
    return PUB.reply(PUB.servers([movie.name, movie.original_name || movie.origin_name], m[2] ? decodeURIComponent(m[2]) : 'Full', opt));
}
