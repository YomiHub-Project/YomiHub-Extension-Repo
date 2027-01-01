load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
load('web.js');

// Trang phát: tập của trang → /ajax/player. Chỉ dùng khi trả thẳng tệp .m3u8/.mp4; trang nhúng thì không can thiệp.
function direct(hash, id) {
  try {
    var r = fetch(BASE_URL + '/ajax/player', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', 'Referer': BASE_URL + '/' }, body: 'link=' + encodeURIComponent(hash) + '&id=' + encodeURIComponent(id) });
    var d = JSON.parse(r.text()), l = d.link;
    if (Array.isArray(l)) l = l[0] && l[0].file;
    return /^https?:\/\/[^?#]+\.(m3u8|mp4)([?#]|$)/i.test(l || '') ? l : '';
  } catch (e) { return ''; }
}
// 0.1.6.2: trang xem của tập trên AnimeVietsub. Chỉ đưa ra khi ứng dụng xin (địa chỉ có "#web"): YomiHub mở trang này trong màn hình xem
// của mình, phim phủ kín khung hình và dùng nút của ứng dụng. Các ứng dụng khác không mở được nên không bao giờ nhận. Trình phát của trang chỉ chạy bên
// trong trang xem ("Video chỉ có thể phát trong iframe"), nên phải mở cả trang chứ không mở riêng khung phát.
function embed(path) { return [{ title: 'AnimeVietsub (web)', data: 'yhweb:' + BASE_URL + path }]; }
// 0.1.7: chưa biết đúng trang tập (trang đòi trình duyệt xác minh, hoặc có nhiều phim trùng tên) → mở trang tìm kiếm của AnimeVietsub với tên
// phim, để người xem tự xác minh và chọn tập ngay trong màn hình xem, thay vì chỉ báo lỗi. Không gửi thêm yêu cầu nào.
function lookUp(names) {
  var u = searchPage(names);
  return u ? [{ title: 'AnimeVietsub – tìm phim (web)', data: 'yhweb:' + u }] : [];
}
// tập của phim NguonC hoặc kho JSON → đúng phim, đúng tập trên trang; không chắc chắn thì trang tìm kiếm
function embedOf(id, names, no) {
  var w = sitePages(id, names, no), last = 0;
  if (w.film && w.map[no]) return embed(w.film + w.map[no]);
  // 0.1.7.1: đã biết đúng phim mà trang chưa ra tập này (danh mục công khai ghi đủ 12 tập, trang mới có 7): trang tìm kiếm không có gì để phát,
  // màn hình xem sẽ quay mãi → không đưa ra, báo rõ tập mới nhất của trang
  if (w.film) for (var k in w.map) last = Math.max(last, +k || 0);
  if (last && +no > last) { G.upto = last; return []; }
  return lookUp(w.names);
}
function filmOf(slug) { return apiData('movie/' + slug).movie; }
function execute(url) {
  var web = /#web$/.test(url), site = [];
  if (web) { url = url.replace(/#web$/, ''); G.web = 1; }
  var nc = ncSlug(url), tap = /[?&]tap=([^&#]*)/.exec(url);
  if (nc) {
    var f = ncFilm(nc);
    if (!f) return Response.error('KẾT NỐI: danh sách phim công khai (NguonC) không trả lời. Thử lại sau ít phút.');
    var o = PUB.span(f.eps);
    o.year = PUB.year(f.year);
    o.anime = true;
    if (web) site = embedOf(nc, [f.name, f.origin_name], PUB.ep(tap ? decodeURIComponent(tap[1]) : 'Full'));
    if (site.length) PUB.until = Date.now() + 15000;
    var got = PUB.servers([f.name, f.origin_name], tap ? decodeURIComponent(tap[1]) : 'Full', o);
    if (site.length) return Response.success(got.concat(site));
    if (!got.length && G.upto) return Response.error('AVSub: AnimeVietsub mới có đến tập ' + G.upto + ', chưa có tập này. Các kho phim công khai cũng chưa có luồng. Hãy thử lại sau khi trang ra tập mới.');
    if (got.length || PUB.down) return PUB.reply(got);
    return Response.error('AVSub: tập này chưa có luồng phát được trong ứng dụng. Hãy quay lại trang phim, bấm nút WebView để xem trên trang AnimeVietsub, hoặc thử lại sau vài ngày.');
  }
  if (!isSite(url)) {
    var list = PUB.film('avs_recent', 'AnimeVietsub', url);
    // đã có luồng để xem: chỉ chờ trang ít giây
    if (web && PUB.at) { G.web = 8; list = list.concat(embedOf(PUB.at.id, PUB.at.names, PUB.ep(PUB.at.ep))); }
    return Response.success(list);
  }
  var path = pathOf(url), doc = siteDoc(path), els = doc.select('a[data-hash]'), cur = null;
  for (var i = 0; i < els.size() && !cur; i++) if (pathOf(els.get(i).attr('href')) === path) cur = els.get(i);
  if (!cur) return Response.error(PUB.MISSING);
  var film = (/-a(\d+)\//.exec(path) || [])[1], l = direct(cur.attr('data-hash'), film);
  if (l) return Response.success([{ title: 'AnimeVietsub', data: l }].concat(web ? embed(path) : [])); // 0.1.7: trang xem là máy chủ dự phòng
  if (web) { site = embed(path); PUB.until = Date.now() + 15000; }
  var info = siteDoc(path.replace(/\/[^\/]*$/, '/')), h = info.select('h1.Title').first() || info.select('h1').first(), s = info.select('.SubTitle').first();
  var title = String(h ? h.text() : '').trim(), sub = String(s ? s.text() : '').trim(), all = [];
  for (i = 0; i < els.size(); i++) all.push(els.get(i).text());
  // cùng phim, cùng tập trên thư mục phim công khai; thà không có luồng còn hơn mở nhầm
  var opt = PUB.span(all);
  opt.anime = true;
  var out = PUB.servers([title, sub].concat(sub.split(/\s*[,|]\s+/)), cur.text(), opt);
  return site.length ? Response.success(out.concat(site)) : PUB.reply(out);
}
