load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(input, page) {
  var p = C.page(page);
  var pat = (G.tabs && G.tabs[input]) || input || "/modules/article/articlelist.php?fullflag=0[&page={p}]";
  var url = X.url(pat, p, '');
  var doc = C.html(url, G.req);
  var out = [], seen = {};

  if (/toplist\.php/i.test(url)) {
    var lis = doc.select("ul.bang li");
    for (var i = 0; i < lis.size(); i++) {
      var li = lis.get(i);
      var a = li.select(".li_title a[href*=articleinfo], a[href*=articleinfo]").first();
      if (!a) continue;
      var link = toBookInfoUrl(a.attr("href"));
      var name = String(a.text() || "").trim();
      if (!link || !name || seen[link]) continue;
      seen[link] = 1;
      var img = li.select(".li_img img, img").first();
      var cover = img ? normZqyUrl(img.attr("src") || "") : "";
      var ps = li.select(".li_txt p");
      var desc = ps.size() ? String(ps.get(0).text() || "").trim() : "";
      out.push({ name: name, link: link, cover: cover, description: desc, host: BASE_URL });
    }
    return Response.success(out, "");
  }

  var rows = doc.select("table.yuepiaobang tbody tr");
  for (var j = 0; j < rows.size(); j++) {
    var tr = rows.get(j);
    var ba = tr.select("td.shuming a[href]").first();
    if (!ba) continue;
    var rawHref = String(ba.attr("href") || "");
    var idm = /[?&](?:aid|id)=(\d+)/.exec(rawHref);
    var blink = toBookInfoUrl(rawHref);
    var bname = String(ba.text() || "").trim();
    if (!blink || !bname || seen[blink]) continue;
    seen[blink] = 1;
    var bcover = idm ? zqyCover(idm[1]) : "";
    var author = String(tr.select("td.author").text() || "").trim();
    var cat = String(tr.select("td.fenlei").text() || "").trim();
    var bdesc = [cat, author].filter(Boolean).join(" · ");
    out.push({ name: bname, link: blink, cover: bcover, description: bdesc, host: BASE_URL });
  }
  var hasNext = doc.select("#pagelink a.next").size() > 0;
  return Response.success(out, C.next(hasNext && out.length > 0, p));
}
