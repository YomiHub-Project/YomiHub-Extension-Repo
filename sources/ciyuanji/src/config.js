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
function cyNextData(url) {
  var r = C.check(C.get(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36" } }), url);
  var html = r.text() || "";
  var m = /<script\s+id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (!m) throw new Error("Không tìm thấy dữ liệu trang (__NEXT_DATA__)");
  var j = JSON.parse(m[1]);
  return (j && j.props && j.props.pageProps) || {};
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
