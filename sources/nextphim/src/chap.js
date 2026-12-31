load('config.js');
load('lib_common.js');
load('lib_public.js');

function execute(url) {
  var slug = "", ep = "Full", yt = "";
  var s = String(url || "").trim();
  var hm = /#np=([^&]+)/.exec(s);
  if (hm) {
    try {
      var o = JSON.parse(decodeURIComponent(hm[1]));
      slug = o.slug || "";
      ep = o.ep || "Full";
      yt = o.yt || "";
    } catch (e) {}
  } else if (s.charAt(0) === "{") {
    try {
      var o2 = JSON.parse(s);
      slug = o2.slug || "";
      ep = o2.ep || "Full";
      yt = o2.yt || "";
    } catch (e) {}
  } else {
    var mSlug = /\/phim\/([^/?#]+)/.exec(s);
    slug = mSlug ? mSlug[1] : (s.split("|")[0] || "");
    yt = s.split("|")[1] || "";
  }
  slug = String(slug || "").replace(/^(?:review-)?phim-/, "");

  var out = [];
  var want = NP.epNo(ep);
  var kk = NP.kkFetch(slug);
  for (var i = 0; i < kk.length; i++) {
    var g = kk[i];
    var it = null;
    for (var j = 0; j < g.items.length; j++) {
      if (NP.epNo(g.items[j].name) === want || NP.epNo(g.items[j].slug) === want) {
        it = g.items[j];
        break;
      }
    }
    if (!it && g.items.length === 1) it = g.items[0];
    if (it && it.m3u8) {
      out.push({
        title: "KKPhim · " + g.server,
        data: JSON.stringify({ url: it.m3u8, ref: BASE_URL + "/" })
      });
    }
  }

  // 0.1.6: các kho phim công khai còn lại, đứng trước trailer
  try {
    if (/^https?:/.test(s)) {
      var doc = C.html(s.split('#')[0]), t1 = doc.select('h1').first(), og = doc.select('meta[property=og:title]').first();
      var y = og ? (/\s((?:19|20)\d\d)\s*\|/.exec(og.attr('content')) || [])[1] : 0;
      var more = PUB.servers([t1 ? t1.text() : ''], ep, { year: y });
      for (var q0 = 0; q0 < more.length; q0++) if (!out.some(function (x) { return x.data.indexOf(more[q0].data) >= 0; })) out.push(more[q0]);
    }
  } catch (e) {}

  if (yt) {
    var p = NP.ytPlayer(yt);
    var sd = (p && p.streamingData) || {};
    if (sd.hlsManifestUrl) {
      out.push({
        title: "Trailer (YouTube HLS)",
        data: JSON.stringify({ yt: true, v: sd.hlsManifestUrl })
      });
    }
    var fmts = (sd.formats || []).filter(function (f) { return f && f.url; })
      .sort(function (a, b) { return (b.height || 0) - (a.height || 0); });
    for (var fi = 0; fi < fmts.length; fi++) {
      out.push({
        title: "Trailer (YouTube " + (fmts[fi].qualityLabel || fmts[fi].quality || "MP4") + ")",
        data: JSON.stringify({ yt: true, v: fmts[fi].url })
      });
    }
    // luồng hình và tiếng tách rời: từ 12/2026 YouTube chỉ cho tải từng đoạn nhỏ nên trình phát của ứng dụng quay vòng mãi
  }

  if (!out.length) {
    return Response.error(yt ? "NextPhim: trang chỉ có trailer YouTube cho phim này, và các kho phim công khai chưa có phim để phát trong ứng dụng." : "NextPhim: phim này chưa có trailer hoặc nguồn phát.");
  }
  return Response.success(out);
}
