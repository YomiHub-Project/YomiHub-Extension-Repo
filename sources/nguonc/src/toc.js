load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var slug = url.split('/').pop();
    var apiUrl = BASE_URL + "/api/film/" + slug;

    var response = fetch(apiUrl);
    if (response.ok) {
        var resJson = response.json();
        var movie = resJson.movie || (resJson.data && resJson.data.movie);
        if (!movie) return Response.error("Không tìm thấy dữ liệu phim");
        
        // 0.1.5: mỗi tập một link (/phim/<slug>?tap=<tên tập>); máy chủ của tập do chap.js tìm.
        var servers = movie.episodes || [], list = [], seen = {};
        for (var i = 0; i < servers.length; i++) {
            var items = servers[i].items || servers[i].server_data || [];
            for (var k = 0; k < items.length; k++) {
                var name = String(items[k].name || '').trim();
                if (!name || seen[name.toLowerCase()]) continue;
                seen[name.toLowerCase()] = 1;
                list.push({ name: /^\d+(\.\d+)?$/.test(name) ? 'Tập ' + name : name, url: "https://phim.nguonc.com/phim/" + slug + '?tap=' + encodeURIComponent(name), host: BASE_URL });
            }
        }
        return Response.success(list);
    }
    return Response.error("Không lấy được danh sách tập phim");
}
