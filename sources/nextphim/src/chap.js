load('config.js');
load('lib_common.js');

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
    slug = mSlug ? mSlug[1].replace(/^review-phim-/, "") : (s.split("|")[0] || "");
    yt = s.split("|")[1] || "";
  }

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
    var ad = (sd.adaptiveFormats || []).filter(function (f) { return f && f.url; });
    var audio = ad.filter(function (f) { return /^audio\/mp4/.test(f.mimeType); })
      .sort(function (a, b) { return (b.bitrate || 0) - (a.bitrate || 0); })[0];
    if (audio) {
      var seenQ = {};
      var vlist = ad.filter(function (f) { return /^video\/mp4/.test(f.mimeType) && /avc1/.test(f.mimeType) && (f.height || 0) <= 1080; })
        .sort(function (a, b) { return (b.height || 0) - (a.height || 0) || (b.bitrate || 0) - (a.bitrate || 0); });
      for (var vi = 0; vi < vlist.length; vi++) {
        var vf = vlist[vi];
        var q = vf.qualityLabel || (vf.height + "p");
        if (seenQ[q]) continue;
        seenQ[q] = 1;
        out.push({
          title: "Trailer (YouTube " + q + ")",
          data: JSON.stringify({ yt: true, v: vf.url, a: audio.url })
        });
      }
    }
  }

  if (!out.length) {
    return Response.error("NextPhim: phim này chưa có trailer hoặc nguồn phát.");
  }
  return Response.success(out);
}
