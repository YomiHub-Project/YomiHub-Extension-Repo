load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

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
// 0.1.6: thêm máy chủ của kho phim công khai cho cùng phim, cùng tập. Trình phát nhúng streamc.xyz không phát được trong ứng dụng.
function rpPublic(url, out) {
  try {
    var slug = rnSlug(url), no = rnEp(url).replace(/^tap-/, ''), page = BASE_URL + '/phim-' + slug + '.html', doc = C.html(page, G.req);
    var names = [X.pick(doc, 'h1')].concat(X.pick(doc, '.rp-detail-alias').split(/\s*,\s+/)), all = [], els = doc.select('.rp-ep-item');
    for (var i = 0; i < els.size(); i++) all.push(els.get(i).text());
    var opt = PUB.span(all), tags = doc.select('.rp-tag-classic');
    for (var j = 0; j < tags.size() && !opt.year; j++) if (/^\s*(?:19|20)\d{2}\s*$/.test(tags.get(j).text())) opt.year = PUB.year(tags.get(j).text());
    var topic = doc.select('a.rp-tag-topic');
    for (var g = 0; g < topic.size(); g++) if (/hoạt hình|anime/i.test(topic.get(g).text())) opt.anime = true;
    var pub = PUB.servers(names, no ? 'Tập ' + no : 'Full', opt);
    out = out.concat(pub);
  } catch (e) {}
  // chỉ còn trình phát nhúng thì báo rõ lý do
  return PUB.reply(out.filter(function (s) { return !/streamc\.xyz\/embed/i.test(s.data); }));
}

// Trình phát a.rophim.net cấp luồng bằng mã riêng của trang: phát cùng phim, cùng tập từ thư mục phim công khai.
function rnChap(url) {
  var slug = rnSlug(url), ep = rnEp(url), html = rnWatch(slug), eps = rnEpisodes(html), all = [], name = '';
  for (var i = 0; i < eps.length; i++) {
    all.push(eps[i].name);
    if (eps[i].slug === ep || (!ep && !name)) name = eps[i].name;
  }
  if (eps.length && !name) return Response.error('RoPhim không còn tập này');
  var doc = C.html(rnMovie(slug)), names = [X.pick(doc, G.d_title)], kw = X.pick(doc, 'meta[name=keywords]@content').split(/,\s*phim /)[0];
  // từ khoá của trang: "<tên phim>,<tên gốc>,phim <tên phim>,..."
  if (kw.indexOf(names[0] + ',') === 0) names.push(kw.slice(names[0].length + 1));
  var opt = PUB.span(all);
  opt.year = PUB.year((/\\?"publish_year\\?":\s*(\d{4})/.exec(html) || [])[1]);
  return PUB.reply(PUB.servers(names, name || ep || 'Full', opt));
}
function rpChap(url) {
  if (RP_NET && rnSlug(url)) return rnChap(url);
  var own = rpEpisode(url), at = rpOpen(own); // rpOpen báo lỗi khi trang mở nhầm tập
  url = at.url;
  try {
    var doc = at.doc;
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
      return rpPublic(own, rpTabs(doc, url, out));
    }
    var em = doc.select('#rpEmbedStage iframe[src]').first();
    if (em && em.attr('src')) {
      var on = doc.select('a.rp-srv-btn.is-active').first();
      return rpPublic(own, rpTabs(doc, url, [{ title: (on && on.attr('data-srv-name')) || 'Server Embed', data: C.fix(em.attr('src')) }]));
    }
  } catch (e) {}
  return X.servers(url);
}
// 0.1.7 (01/01/2027): trang xem nay chuyển sang tên miền khác (rophim.ahphim.com), còn trang phim vẫn ở rophim3.homes. Trình phát web của YomiHub
// dừng khi trang đổi tên miền giữa chừng, nên đưa thẳng địa chỉ cuối. Chỉ đưa ra khi ứng dụng xin (địa chỉ có "#web").
// Ứng dụng không cho biết địa chỉ sau khi chuyển hướng, nên thử thẳng tên miền trang xem; không còn phim ở đó thì giữ địa chỉ cũ.
var RP_WATCH = 'https://rophim.ahphim.com';
function rpWeb(url) {
  var page = url.replace(/#.*$/, ''), to = page.replace(/^https?:\/\/(?:www\.)?rophim3\.homes/i, RP_WATCH);
  if (to !== page) try { var r = C.get(to, G.req); if (r.ok && /id="rp(?:EmbedStage|ArtPlayer)"/.test(r.text())) page = to; } catch (e) {}
  return { title: 'Rổ Phim (web)', data: 'yhweb:' + page };
}
function execute(url) {
  var raw = String(url || ''), web = /#web$/.test(raw), list = [], r;
  if (!web) return rpChap(raw);
  raw = raw.replace(/#web$/, '');
  try { r = rpChap(raw); if (r && r.code === 0 && r.data && r.data.length) list = r.data; } catch (e) {}
  try { if (!RP_NET) raw = rpOpen(rpEpisode(raw)).url; } catch (e) { if (/nhầm tập|không còn tập/.test(String(e))) return list.length ? Response.success(list) : Response.error(String(e.message || e)); }
  return Response.success(list.concat([rpWeb(raw)]));
}
