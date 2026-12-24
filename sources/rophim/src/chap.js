load('config.js');
load('lib_common.js');
load('lib_generic.js');

function rpDecodeAttr(s) {
  return String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'");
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
      return Response.success(out);
    }
    var em = doc.select('#rpEmbedStage iframe[src]').first();
    if (em && em.attr('src')) {
      return Response.success([{ title: 'Server Embed', data: C.fix(em.attr('src')) }]);
    }
  } catch (e) {}
  return X.servers(url);
}
