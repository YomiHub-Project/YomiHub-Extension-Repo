load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');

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
  var q = String(names[0] || names[1] || '').replace(/[^0-9A-Za-zÀ-ỹ]+/g, ' ').trim().split(' ').slice(0, 6).join('+');
  return q ? [{ title: 'AnimeVietsub – tìm phim (web)', data: 'yhweb:' + BASE_URL + '/tim-kiem/' + encodeURIComponent(q).replace(/%2B/g, '+') + '/' }] : [];
}
// trang của đúng phim này theo một tên; '' khi không có hoặc không chắc chắn
function filmPage(k, name) {
  var q = PUB.query(name).replace(/[^0-9A-Za-z\u00c0-\u1ef9]+/g, ' ').trim().split(' ').slice(0, 6).join('+');
  if (q.length < 3) return '';
  var l = siteItems(siteDoc('/tim-kiem/' + encodeURIComponent(q).replace(/%2B/g, '+') + '/')).filter(function (x) { return isSite(x.link); });
  function hit(cut) { return l.filter(function (x) { return PUB.same(k, { name: cut ? x.name.split(/\s*:\s/)[0] : x.name, origin_name: '' }, '') === k.season; }); }
  // "Kyouran Reijou Nia Liston: Byoujaku Reijou ni…": trang ghi cả phụ đề, chỉ nhận khi không có phim nào trùng cả tên
  var all = hit(0), one = all.length ? all : hit(1);
  return one.length === 1 ? pathOf(one[0].link).replace(/\/$/, '') : '';
}
// tập của phim NguonC hoặc kho JSON → đúng phim, đúng tập trên trang; không chắc chắn thì trang tìm kiếm
function embedOf(id, names, no) {
  try {
    var k = PUB.keys(names), film = '', map = {}, i, j;
    // 0.1.7: nhớ cả trang của từng tập, nên chỉ tập đầu tiên của phim phải hỏi trang
    try { var saved = String(localStorage.getItem('avs_web_' + id) || '').split('\n'); film = saved[0]; for (i = 1; i < saved.length; i++) { var kv = saved[i].split(' '); map[kv[0]] = map[kv[0]] || kv[1]; } } catch (e) {}
    if (film && map[no]) return embed(film + map[no]);
    // 0.1.7: kho JSON ghi tên Việt và tên Anh, trang ghi tên Nhật (romaji): lấy tên Nhật ở AniList. Kho JSON hỏi tên Nhật trước, NguonC
    // (đã có tên Nhật) chỉ hỏi khi không thấy.
    for (i = 0; i < 2 && !film; i++) {
      var ask = k.ask.slice(0, 2);
      if (G.web > 1 ? !i : i) {
        ask = PUB.aliases(k, 0).names.filter(function (x) { return !k.map[PUB.norm(x)] && PUB.norm(x).length > 2 && /^[\x20-\x7e\u00c0-\u1ef9]+$/.test(x); }).slice(0, 2);
        for (j = 0; j < ask.length; j++) { k.map[PUB.norm(ask[j])] = 1; PUB.learn(k, ask[j], PUB.norm(ask[j])); }
        if (ask.length) names = ask;
      }
      for (j = 0; j < ask.length && !film; j++) film = filmPage(k, ask[j]);
    }
    if (!film) return lookUp(names);
    var els = siteDoc(film + '/xem-phim.html').select('a[data-hash]'), keep = [film], hit = '';
    for (j = 0; j < els.size(); j++) {
      var n = PUB.ep(els.get(j).text()), at = pathOf(els.get(j).attr('href'));
      if (n === no && !hit) hit = at;
      if (at.indexOf(film) === 0 && keep.length < 400) keep.push(n + ' ' + at.slice(film.length));
    }
    try { localStorage.setItem('avs_web_' + id, keep.join('\n')); } catch (e) {}
    if (hit) return embed(hit);
  } catch (e) {}
  return lookUp(names);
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
