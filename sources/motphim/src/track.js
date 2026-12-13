load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.1: motchill.one phát qua embed streamc.xyz giống NguonC → POST "bootstrap" lấy playlist HLS, phát trực tiếp
// (http2: true cho cầu nối HTTP/2 của Aniyomi/Nekoyomi). Trang khác → bóc luồng chung X.track.
function execute(data) {
    if (!data) return Response.error("Link trống");
    if (!/streamc\.xyz\/embed/i.test(data)) return X.track(data);
    return streamc(data);
}

function streamc(data) {
    // streamc.xyz embed: POST "bootstrap" to embed.php itself; the server answers with a pre-issued HLS playlist URL.
    // (Cloudflare on the embed host rejects requests without a browser User-Agent.)
    var embedOrigin = data.replace(/^(https?:\/\/[^\/]+).*$/, "$1");
    var ua = UserAgent.chrome();
    var response = fetch(data, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "User-Agent": ua,
            "Origin": embedOrigin,
            "Referer": data
        },
        body: JSON.stringify({
            action: "bootstrap",
            referrer: BASE_URL + "/",
            frame_origins: [BASE_URL],
            request_grant: true,
            playlist_format: "hls",
            pretty_url: true,
            path_chunks: true,
            bootstrap_format: "json"
        })
    });
    if (!response.ok) return Response.error("Không lấy được cấu hình video (HTTP " + response.status + ")");
    var json = response.json();
    var playlist = json && json.preissued && json.preissued.playlist;
    if (!playlist) return Response.error(json && json.turnstileEnabled ? "Server này bật Cloudflare Turnstile — chọn server khác" : "Không tìm thấy link phát video");

    // 0.1.2: return direct HTTPS .m3u8 URL (NEVER data:application/x-mpegURL;base64,... which hangs media_kit/libmpv).
    // 0.0.5: streamc.xyz and segment hosts (*.amass11.top, *.hihihoho1.top) need HTTP/2 + Chrome User-Agent + embed Referer.
    return Response.success({
        type: "native",
        data: playlist,
        host: embedOrigin,
        mimeType: "application/x-mpegURL",
        http2: true,
        headers: {
            "User-Agent": ua,
            "Referer": embedOrigin + "/"
        }
    });
}
