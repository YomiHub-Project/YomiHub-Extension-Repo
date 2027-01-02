var BASE_URL = "https://www.ciyuanji.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "书库": "/l_c_0_0_0_0_{p}.html",
    "轻小说": "/l_c_101_0_0_0_{p}.html",
    "同人": "/l_c_115_0_0_0_{p}.html",
    "玄幻": "/l_c_102_0_0_0_{p}.html",
    "都市": "/l_c_106_0_0_0_{p}.html",
    "仙侠": "/l_c_105_0_0_0_{p}.html"
  }
};
function cyNextData(url, isValid, maxTries) {
  var tries = maxTries || 3;
  var lastErr = "";
  var lastPp = null;
  var hdrs = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Referer": BASE_URL + "/"
  };
  for (var i = 0; i < tries; i++) {
    try {
      var r = C.check(C.get(url, { headers: hdrs }), url);
      var html = r.text() || "";
      var m = /<script\s+id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i.exec(html);
      if (!m) {
        lastErr = "Không tìm thấy dữ liệu trang (__NEXT_DATA__)";
      } else {
        var j = JSON.parse(m[1]);
        var pp = (j && j.props && j.props.pageProps) || {};
        lastPp = pp;
        if (!isValid || isValid(pp)) return pp;
        lastErr = "Máy chủ trả dữ liệu __NEXT_DATA__ chưa đầy đủ";
      }
    } catch (e) {
      lastErr = String((e && e.message) || e);
      if (/CLOUDFLARE|ĐĂNG NHẬP/i.test(lastErr)) throw e;
    }
    if (i + 1 < tries) sleep(500 * (i + 1));
  }
  if (lastPp) return lastPp;
  throw new Error(lastErr || "Không tải được dữ liệu từ ciyuanji.com");
}
function cyMapBooks(list) {
  var out = [];
  for (var i = 0; i < (list || []).length; i++) {
    var b = list[i];
    if (!b || !b.bookId || !b.bookName) continue;
    var desc = (b.authorName ? String(b.authorName).trim() + " — " : "") + String(b.notes || "").replace(/\s+/g, " ").trim();
    out.push({
      name: String(b.bookName).trim(),
      link: BASE_URL + "/b_d_" + b.bookId,
      cover: String(b.imgUrl || b.blurryImgUrl || "").trim(),
      description: desc,
      host: BASE_URL
    });
  }
  return out;
}
