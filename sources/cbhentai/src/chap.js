load("config.js");

// 0.1.1 (04/12/2026, Claude — đọc trang bằng trình duyệt Cốc Cốc của chủ dự án):
// HentaiCube nạp ảnh chương bằng JavaScript qua /wp-json/manga-reader/v3/pages kèm "chapter guard" Cloudflare Turnstile.
// Tiện ích KHÔNG giải Turnstile. Thứ tự: (1) ảnh có sẵn trong HTML (bản cũ / tên miền phụ); (2) trình duyệt ẩn của app
// (vBook có Engine.newBrowser: trang tự chạy như trong trình duyệt của người dùng); (3) báo lỗi rõ để mở WebView.
function pickImages(doc) {
  var imgs = doc.select('.reading-content img, .page-break img, img[src*="cdn."], img[data-src*="cdn."]');
  var data = [], seen = {};
  for (var i = 0; i < imgs.size(); i++) {
    var e = imgs.get(i);
    var src = (e.attr("data-src") || e.attr("data-lazy-src") || e.attr("src") || "").trim();
    if (!src || src.indexOf("data:") === 0) continue;
    if (src.indexOf("//") === 0) src = "https:" + src;
    if (src.indexOf("http") !== 0) src = resolveUrl(src);
    if (seen[src] || /logo|avatar|banner|loading/i.test(src)) continue;
    seen[src] = 1; data.push(src);
  }
  return data;
}

function execute(url) {
  var chapUrl = resolveUrl(url);
  var res = fetch(chapUrl, FETCH_OPTIONS);
  checkCloudflare(res);
  if (res && res.ok) {
    var data = pickImages(res.html());
    if (data.length) return Response.success(data);
  }
  var hasBrowser = false;
  try { hasBrowser = typeof Engine !== "undefined" && Engine && typeof Engine.newBrowser === "function"; } catch (e) {}
  if (hasBrowser) {
    try {
      var browser = Engine.newBrowser();
      browser.setUserAgent(UserAgent.ios());
      var doc = browser.launch(chapUrl, 15000);
      browser.close();
      var data2 = pickImages(doc);
      if (data2.length) return Response.success(data2);
    } catch (e) {}
  }
  return Response.error("CLOUDFLARE: Chương HentaiCube được bảo vệ bằng Cloudflare Turnstile. Mở chương bằng WebView trong ứng dụng, xác minh rồi tải lại.");
}
