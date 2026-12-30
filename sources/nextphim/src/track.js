load('config.js');
load('lib_common.js');
load('lib_public.js');

function execute(data) {
  var s = String(data || "").trim();
  if (!s) return Response.error("Link phát trống");
  var pub = PUB.track(s);
  if (pub) return pub;
  if (s.charAt(0) === "{") {
    var o = JSON.parse(s);
    if (o.yt) {
      var tr = {
        type: "native",
        data: o.v,
        mimeType: /\.m3u8/i.test(o.v) ? "application/x-mpegURL" : "video/mp4",
        headers: {
          "User-Agent": NP.YT_UA,
          "Referer": "https://www.youtube.com/",
          "Origin": "https://www.youtube.com"
        }
      };
      if (o.a) tr.audios = [{ data: o.a, label: "Âm thanh gốc" }];
      return Response.success(tr);
    }
    if (o.url) {
      return Response.success({
        type: "native",
        data: o.url,
        mimeType: /\.m3u8/i.test(o.url) ? "application/x-mpegURL" : "video/mp4",
        headers: {
          "User-Agent": NP.UA,
          "Referer": o.ref || (BASE_URL + "/"),
          "Origin": BASE_URL
        }
      });
    }
  }
  return Response.success({
    type: "native",
    data: s,
    mimeType: /\.m3u8/i.test(s) ? "application/x-mpegURL" : "video/mp4",
    headers: {
      "User-Agent": NP.UA,
      "Referer": BASE_URL + "/",
      "Origin": BASE_URL
    }
  });
}
