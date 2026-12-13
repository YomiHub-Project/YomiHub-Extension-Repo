var BASE_URL = "https://nextphim.net";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}

var NP = {
  UA: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  YT_UA: "com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)",
  headers: function (ref) {
    return {
      "User-Agent": NP.UA,
      "Referer": ref || (BASE_URL + "/"),
      "Origin": BASE_URL
    };
  },
  getHtml: function (url) {
    var r = C.check(C.get(url, { headers: NP.headers() }), url);
    return r.text() || "";
  },
  pathOf: function (u) {
    return String(u || "").replace(/^https?:\/\/[^/]+/, "");
  },
  epNo: function (s) {
    s = String(s || "").toLowerCase();
    if (/full|trọn bộ|tron-bo/.test(s)) return 0;
    var m = /(\d+(?:\.\d+)?)/.exec(s);
    return m ? parseFloat(m[1]) : -1;
  },
  parseCards: function (html, page) {
    var doc = Html.parse(html, BASE_URL);
    var cards = doc.select("a.search-card, a.mf-card, article a[href], .post-item a[href]");
    var items = [];
    var seen = {};
    for (var i = 0; i < cards.size(); i++) {
      var a = cards.get(i);
      var href = String(a.attr("href") || "").trim();
      if (!href || !(/^https?:\/\/[^/]*nextphim\.net\/|^\//i.test(href))) continue;
      if (/\/(page|tag|category|author)\//i.test(href)) continue;
      var abs = C.fix(href);
      if (seen[abs]) continue;
      var img = a.select("img").first();
      if (!img) continue;
      var t = a.select(".search-card__title, .mf-card__title, .entry-title, h2, h3").first();
      var name = ((t ? t.text() : "") || a.attr("title") || img.attr("alt") || "").replace(/\s+/g, " ").trim();
      if (!name) continue;
      seen[abs] = 1;
      items.push({
        name: name,
        link: abs,
        cover: C.img(img),
        description: "",
        host: BASE_URL
      });
    }
    var hasNext = /\/page\/\d+\//.test(html) && items.length >= 10;
    return Response.success(items, C.next(hasNext, page));
  },
  kkFetch: function (slug) {
    if (!slug) return [];
    var apis = ["https://phimapi.com/phim/", "https://ophim1.com/phim/"];
    for (var i = 0; i < apis.length; i++) {
      try {
        var r = fetch(apis[i] + encodeURIComponent(slug), {
          headers: { "User-Agent": NP.UA, "Accept": "application/json" }
        });
        if (!r || !r.ok) continue;
        var b = String(r.text() || "").trim();
        if (b.charAt(0) !== "{") continue;
        var d = JSON.parse(b);
        var eps = d.episodes || (d.data && d.data.item && d.data.item.episodes) || [];
        if (!eps || !eps.length) continue;
        var out = [];
        for (var j = 0; j < eps.length; j++) {
          var g = eps[j];
          var sd = g.server_data || [];
          var list = [];
          for (var k = 0; k < sd.length; k++) {
            var e = sd[k];
            list.push({
              name: e.name || "",
              slug: e.slug || "",
              m3u8: e.link_m3u8 || "",
              embed: e.link_embed || ""
            });
          }
          out.push({ server: g.server_name || "Server", items: list });
        }
        return out;
      } catch (e) {}
    }
    return [];
  },
  ytPlayer: function (id) {
    if (!id) return null;
    try {
      var body = {
        videoId: id,
        contentCheckOk: true,
        racyCheckOk: true,
        context: {
          client: {
            clientName: "IOS",
            clientVersion: "20.10.4",
            deviceMake: "Apple",
            deviceModel: "iPhone16,2",
            osName: "iPhone",
            osVersion: "18.3.2.22D82",
            hl: "vi",
            gl: "VN"
          }
        }
      };
      var r = fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Origin": "https://www.youtube.com",
          "Referer": "https://www.youtube.com/",
          "User-Agent": NP.YT_UA
        },
        body: JSON.stringify(body)
      });
      if (!r || !r.ok) return null;
      var p = r.json();
      var st = (p && p.playabilityStatus) || {};
      if (st.status && st.status !== "OK") return null;
      return p;
    } catch (e) {
      return null;
    }
  }
};
