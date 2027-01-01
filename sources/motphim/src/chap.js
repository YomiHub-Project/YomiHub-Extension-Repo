load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
function mpServer(href) {
  var m = /[?&]server=([^&#]+)/.exec(String(href || '').replace(/&#43;/g, '+').replace(/&amp;/g, '&'));
  return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
}
function execute(url) {
  var slug = mpSlug(url), ep = mpEp(url);
  if (!slug) return X.servers(url);
  // Link tập kiểu cũ và link phim lẻ: tìm link tập hiện nay trong trang phim.
  var doc = C.html(mpMovie(url), G.req), els = doc.select(G.ch_list), out = [], seen = {}, all = [], closed = 0;
  for (var i = 0; i < els.size(); i++) {
    var href = C.fix(els.get(i).attr('href')), name = mpServer(href) || 'Máy chủ';
    all.push(els.get(i).text());
    if ((ep && mpEp(href) !== ep) || seen[name]) continue;
    seen[name] = 1;
    // trình phát của NguonC chỉ nhận trình duyệt
    if (MC1 || /NguonC/i.test(name)) { closed++; continue; }
    out.push({ title: name, data: href });
  }
  if (!els.size()) return Response.error('Phim này chưa có tập nào để phát (mới có trailer)');
  if (!out.length && !closed) return Response.error('MotPhim không còn tập này');
  // 0.1.6: luôn thêm máy chủ của kho phim công khai, không chỉ khi máy chủ của trang bị đóng
  try {
    var names = [], h = doc.select('h1.mp-detail-title, h2.mp-detail-subtitle, .mp-detail-origin, .mp-detail-original, .detail-info h1, .detail-original');
    for (i = 0; i < h.size() && i < 4; i++) names.push(h.get(i).text());
    var opt = PUB.span(all), y = doc.select('.mp-detail-chips a[href*="/nam/"], a.mp-cloud-tag[href*="/nam/"]').first(), e1 = MC1 ? doc.select('.detail-info .eyebrow').first() : null;
    opt.year = y || e1 ? PUB.year((/(?:19|20)\d\d/.exec(y ? y.attr('href') : e1.text()) || [])[0]) : 0;
    out = out.concat(PUB.servers(names, ep || 'Full', opt));
  } catch (e) {}
  if (!out.length) return PUB.reply(out);
  return Response.success(out);
}
