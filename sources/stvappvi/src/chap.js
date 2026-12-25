load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var m = url.match(/\/truyen\/([^\/]+)\/(\d+)\/(\d+)\/(\d+)/);
  if (m) {
    var host = m[1], vol = m[2], bookid = m[3], cid = m[4];
    var apiUrl = BASE_URL + "/index.php?bookid=" + bookid + "&h=" + host + "&c=" + cid + "&ngmar=readc&sajax=readchapter&sty=1";
    var lastStatus = 0;
    var lastCode = null;
    try {
      var res = fetch(apiUrl, {
        method: "POST",
        headers: {
          "Referer": url,
          "User-Agent": "Mozilla/5.0",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "rescan=true&k="
      });
      if (res) {
        lastStatus = res.status;
        var json = JSON.parse(res.text());
        if (json && json.data && String(json.data).length > 50) {
          return Response.success(json.data);
        }
        if (json && json.code != null) lastCode = json.code;
      }
    } catch (e) {}
    var detail = lastCode !== null ? ("mã " + lastCode) : ("HTTP " + lastStatus);
    return Response.error("XÁC MINH: Trang Sáng Tác Việt (" + BASE_URL + ") yêu cầu xác minh JavaScript/cookie chống bot (" + detail + "). Không vượt bảo vệ; mở chương bằng WebView trong ứng dụng.");
  }
  return Response.error("URL chương không hợp lệ: " + url);
}
