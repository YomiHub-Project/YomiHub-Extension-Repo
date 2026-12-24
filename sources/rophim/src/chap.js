load('config.js');
load('lib_common.js');
load('lib_generic.js');

function rpDecodeAttr(s) {
  return String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'");
}

// Các máy chủ khác của tập, theo nút đổi máy chủ trên trang xem.
function rpTabs(doc, url, out) {
  var els = doc.select('a.rp-srv-btn[data-srv-name]'), first = [];
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i), name = a.attr('data-srv-name'), href = a.attr('href');
    if (!name || !href || /(^|\s)is-active(\s|$)/.test(a.attr('class') || '')) continue;
    if (out.some(function (o) { return o.title === name; })) continue;
    (i === 0 ? first : out).push({ title: name, data: X.rel(href, url) });
  }
  return first.concat(out);
}

function execute(url) {
  url = rpEpisode(url);
  try {
    var doc = C.html(url, G.req);
    var stage = doc.select('#rpArtPlayer').first();
    if (stage) {
      var srv = stage.attr('data-server') || 'Server chính';
      var out = [{ title: srv, data: url }];
      var seen = {};
      var primaryM3u8 = (stage.attr('data-m3u8') || '').trim();
      if (primaryM3u8) seen[primaryM3u8] = 1;
      var relay = (stage.attr('data-relay-url') || '').trim();
      if (relay) out.push({ title: srv + ' (Relay dự phòng)', data: C.fix(relay) });
      var rawAlt = rpDecodeAttr(stage.attr('data-alt-sources'));
      if (rawAlt) {
        try {
          var alts = JSON.parse(rawAlt);
          if (alts && alts.length) {
            for (var i = 0; i < alts.length; i++) {
              var a = alts[i];
              if (!a) continue;
              var u = (a.m3u8 || a.relay || a.embed || '').trim();
              if (u && !seen[u]) {
                seen[u] = 1;
                out.push({ title: a.server || ('Server ' + (i + 2)), data: C.fix(u) });
              }
            }
          }
        } catch (e) {}
      }
      return Response.success(rpTabs(doc, url, out));
    }
    var em = doc.select('#rpEmbedStage iframe[src]').first();
    if (em && em.attr('src')) {
      var on = doc.select('a.rp-srv-btn.is-active').first();
      return Response.success(rpTabs(doc, url, [{ title: (on && on.attr('data-srv-name')) || 'Server Embed', data: C.fix(em.attr('src')) }]));
    }
  } catch (e) {}
  return X.servers(url);
}
