var BASE_URL = "https://khotruyenchu.fun";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
try { if (CONFIG_URL) BASE_URL = String(CONFIG_URL).replace(/\/+$/, ""); } catch (e) {}

function ktcFix(u) {
  return C.fix(u, BASE_URL);
}

function ktcDoc(url) {
  var u = ktcFix(url);
  var r = C.check(C.get(u, { headers: { "Referer": BASE_URL + "/" } }), u);
  return r.html();
}

function ktcParseCards(doc) {
  var out = [];
  var seen = {};
  var cards = doc.select("div.home-story-card");
  for (var i = 0; i < cards.size(); i++) {
    var el = cards.get(i);
    var a = el.select("h3.hs-title a, a.hs-thumb, a[href*='/truyen/']").first();
    if (!a) continue;
    var link = ktcFix(a.attr("href"));
    if (!link || seen[link]) continue;
    var titleEl = el.select("h3.hs-title a").first();
    var img = el.select("img").first();
    var name = ((titleEl ? titleEl.text() : "") || (img ? img.attr("alt") : "") || a.attr("title") || "").replace(/\s+/g, " ").trim();
    if (!name) continue;
    seen[link] = true;
    out.push({
      name: name,
      link: link,
      cover: img ? ktcFix(C.img(img)) : "",
      description: "",
      host: BASE_URL
    });
  }
  if (out.length === 0) {
    var listItems = doc.select("a.story-list-item");
    for (var j = 0; j < listItems.size(); j++) {
      var item = listItems.get(j);
      var href = ktcFix(item.attr("href"));
      if (!href || seen[href]) continue;
      var tEl = item.select("h3.story-list-title").first();
      var im = item.select("img").first();
      var title = ((tEl ? tEl.text() : "") || (im ? im.attr("alt") : "") || "").replace(/\s+/g, " ").trim();
      if (!title) continue;
      seen[href] = true;
      var auEl = item.select(".story-list-author").first();
      out.push({
        name: title,
        link: href,
        cover: im ? ktcFix(C.img(im)) : "",
        description: auEl ? auEl.text().replace(/\s+/g, " ").trim() : "",
        host: BASE_URL
      });
    }
  }
  return out;
}
