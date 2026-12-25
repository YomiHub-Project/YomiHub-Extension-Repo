load('config.js');
load('lib_common.js');
load('lib_public.js');

function execute(url) {
  var open = PUB.track(url);
  if (open) return open;
  if (/\.m3u8|\.mp4/i.test(url)) {
    return Response.success({
      type: 'native',
      data: url,
      headers: { Referer: BASE_URL + '/' }
    });
  }

  // 0.1.3: trang xem mới /xem/<slug>-<animeId>/ep-<số>-<episodeId> → API /anime/watch/episode/<episodeId>
  var mNew = /\/xem\/[^\/]*-([0-9]+)\/ep-[0-9.]+-([0-9]+)/.exec(url);
  if (mNew) {
    try {
      var dn = requestApiJson('/anime/watch/episode/' + mNew[2]);
      var su = dn && dn.data && (dn.data.stream_url || dn.data.url || dn.data.link);
      if (su) return Response.success({ type: 'native', data: su, headers: { Referer: BASE_URL + '/' } });
    } catch (e) {}
  }
  // Attempt to fetch stream via API if episode ID is extractable
  var mEp = /\/([0-9]+)-([0-9]+)\.html/.exec(url);
  if (mEp) {
    var animeId = mEp[1];
    var epNum = mEp[2];
    try {
      var d = requestApiJson('/anime/watch/episode/' + animeId + '?ep=' + epNum);
      if (d && d.data && d.data.stream_url) {
        return Response.success({
          type: 'native',
          data: d.data.stream_url,
          headers: { Referer: BASE_URL + '/' }
        });
      }
    } catch (e) {}
  }

  // 0.1.0: never hand an HTML page to the player as a "native" stream (the player spins forever).
  // Since 11/2026 the API answers 401 PRIVATE_MODE for every episode: the site requires an account.
  return Response.error('Anime47 đang bật chế độ riêng tư: cần đăng nhập tài khoản Anime47 (mở nguồn bằng WebView, đăng nhập rồi tải lại) mới xem được tập này.');
}
