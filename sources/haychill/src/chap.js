load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

function hcDirectStream(html) {
  var svu = /"single_video_url"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(html);
  if (svu && svu[1]) {
    var val = '';
    try { val = JSON.parse('"' + svu[1] + '"'); } catch (e) { val = svu[1].replace(/\\\//g, '/'); }
    if (/^https?:\/\/[^"'\s<>]+\.(?:m3u8|mp4)(?:[?#]|$)/i.test(val)) return val;
  }
  var sniffed = X.sniff(html);
  if (sniffed && !(C.isAdUrl && C.isAdUrl(sniffed))) return sniffed;
  return '';
}

function execute(url) {
  var u = C.fix(url);
  var r = C.check(C.get(u, G.req), u);
  var html = String(r.text() || '');
  var direct = hcDirectStream(html);

  var hasStreamc = /streamc\.xyz\/embed/i.test(html);
  var doc = Html.parse(html, u);
  var names = PUB.names(doc);
  var descEl = doc.select('meta[name=description]').first();
  var desc = descEl ? String(descEl.attr('content') || '') : '';
  var year = PUB.pageYear(doc);
  var dm = /\(([^()]{2,120}?)\s+(\d{4})\)/.exec(desc);
  if (dm) {
    if (dm[1]) names.push(dm[1].trim());
    if (!year) year = PUB.year(dm[2]);
  }
  if (!year) {
    var ys = PUB.years(desc);
    if (ys.length) year = ys[0];
  }

  var epItems = doc.select('div.series-listing a.series-item, a[href*=video_index=]');
  var epNames = [];
  var activeEp = '';
  for (var i = 0; i < epItems.size(); i++) {
    var el = epItems.get(i);
    var txt = String(el.text() || '').replace(/\s+/g, ' ').trim();
    if (txt) epNames.push(txt);
    var cls = String(el.attr('class') || '');
    if (!activeEp && /\bactive\b/i.test(cls)) activeEp = txt;
  }
  if (!activeEp) {
    var vm = /[?&]video_index=(\d+)/.exec(u);
    if (vm) {
      var idx = parseInt(vm[1], 10) - 1;
      if (idx >= 0 && idx < epNames.length) activeEp = epNames[idx];
      else activeEp = vm[1];
    }
  }
  var epLabel = activeEp || (epNames.length === 1 ? epNames[0] : 'Full');
  var opt = PUB.span(epNames);
  opt.year = year;
  if (/\/phim-hoat-hinh|anime/i.test(u) || /hoạt hình|anime/i.test(desc)) opt.anime = true;

  // 0.1.7: với phim lẻ (/phim-le/), trang tách các máy chủ thành các thẻ ?video_index=N — gom thêm luồng trực tiếp (.m3u8/.mp4) từ các thẻ cùng phim
  var own = [], seenUrl = {};
  if (direct) { own.push({ title: 'HayChill (HLS)', data: direct }); seenUrl[direct] = 1; }
  if (/\/phim-le\//i.test(u) && epItems.size() > 1) {
    var tried = 0;
    for (var sIdx = 0; sIdx < epItems.size() && tried < 4; sIdx++) {
      var sEl = epItems.get(sIdx);
      var sHref = C.fix(String(sEl.attr('href') || '').trim());
      if (!sHref || sHref === u || sHref.indexOf('video_index=') < 0) continue;
      tried++;
      try {
        var sr = C.get(sHref, G.req);
        var sHtml = sr && sr.ok ? String(sr.text() || '') : '';
        var sDir = hcDirectStream(sHtml);
        if (sDir && !seenUrl[sDir]) {
          seenUrl[sDir] = 1;
          var sLbl = String(sEl.text() || '').replace(/\s+/g, ' ').trim();
          own.push({ title: 'HayChill' + (sLbl ? ' (' + sLbl + ')' : '') + ' (HLS)', data: sDir });
        }
      } catch (e2) {}
    }
  }
  if (own.length) return Response.success(PUB.add(own, names, epLabel, epNames, opt));
  if (hasStreamc) {
    var pubServers = PUB.servers(names, epLabel, opt);
    if (pubServers && pubServers.length) return Response.success(pubServers);
    return Response.error(PUB.down
      ? ('KẾT NỐI: thư mục phim công khai ' + PUB.down + ' không trả lời. Thử lại sau ít phút.')
      : 'Trình phát embed streamc.xyz của HayChill chỉ nhận trình duyệt (native_unsupported), và chưa thư mục phim công khai nào có đúng tập này.');
  }

  return X.servers(u);
}
