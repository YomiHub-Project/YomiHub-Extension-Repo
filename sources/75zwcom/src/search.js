load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('site.js');
function execute(key, page) {
  var q = String(key || "").trim();
  if (!q) return Response.success([], "");
  var res = C.get(BASE_URL + "/search.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/" },
    body: "searchtype=all&369koolearn=" + encodeURIComponent(q)
  });
  if (!res || !res.ok) {
    if (res && res.status === 403) {
      return Response.error("CAPTCHA: trang " + BASE_URL + " yêu cầu xác minh khi tìm kiếm. Mở nguồn bằng WebView trong ứng dụng.");
    }
    return Response.error("HTTP " + (res ? res.status : 0) + " search");
  }
  var raw = res.text();
  if (/搜索间隔为\s*30\s*秒/.test(raw)) {
    return Response.error("Trang giới hạn tìm kiếm 30 giây/lần, thử lại sau ít giây.");
  }
  var doc = Html.parse(raw, BASE_URL);
  var els = doc.select("#sitembox dl");
  var data = [];
  var seen = {};
  for (var i = 0; i < els.size(); i++) {
    var e = els.get(i);
    var a = e.select("h3 a, dd a[href*=xiaoshuo]").first();
    if (!a) continue;
    var link = absUrl75(a.attr("href"));
    if (!link || seen[link]) continue;
    seen[link] = true;
    var img = e.select("img").first();
    var cover = img ? absUrl75(img.attr("data-original") || img.attr("data-src") || img.attr("src")) : "";
    var other = e.select("dd.book_other").first();
    var descEl = e.select("dd.book_des").first();
    var desc = other ? other.text().replace(/\s+/g, " ").trim() : "";
    var sdesc = descEl ? descEl.text().replace(/\s+/g, " ").trim() : "";
    if (sdesc) desc = desc ? (desc + " — " + sdesc) : sdesc;
    data.push({
      name: (a.attr("title") || a.text() || "").trim(),
      link: link,
      cover: cover,
      description: desc,
      host: BASE_URL
    });
  }
  return Response.success(data, "");
}
