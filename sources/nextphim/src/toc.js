load('config.js');
load('lib_common.js');

function execute(url) {
  var html = NP.getHtml(url);
  var path = NP.pathOf(url).replace(/[?#].*$/, "").replace(/\/+$/, "");
  var slug = path.split("/").pop().replace(/^(?:review-)?phim-/, "");
  var ym = /data-video="([A-Za-z0-9_-]{11})"/.exec(html) || /(?:youtube(?:-nocookie)?\.com\/embed\/|youtu\.be\/|watch\?v=)([A-Za-z0-9_-]{11})/.exec(html);
  var yt = ym ? ym[1] : "";

  var kk = NP.kkFetch(slug);
  var best = null;
  for (var i = 0; i < kk.length; i++) {
    if (!best || kk[i].items.length > best.length) best = kk[i].items;
  }
  if (best && best.length > 1) {
    var eps = [];
    for (var j = 0; j < best.length; j++) {
      var it = best[j];
      eps.push({
        name: it.name || ("Tập " + (j + 1)),
        url: BASE_URL + "/phim/" + slug + "/#np=" + encodeURIComponent(JSON.stringify({ slug: slug, ep: it.slug || it.name, yt: yt })),
        host: BASE_URL
      });
    }
    return Response.success(eps);
  }
  return Response.success([{
    name: yt ? "Trailer & Phim" : "Xem phim",
    url: BASE_URL + "/phim/" + slug + "/#np=" + encodeURIComponent(JSON.stringify({ slug: slug, ep: "Full", yt: yt })),
    host: BASE_URL
  }]);
}
