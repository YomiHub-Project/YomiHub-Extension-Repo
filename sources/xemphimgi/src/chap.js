load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.7: đọc toàn bộ máy chủ trong biến all_sources của trang (luồng trực tiếp đứng trước, đủ tên miền), rồi nối kho phim công khai
function xpParseSources(html) {
  var list = [], m = /var\s+all_sources\s*=\s*(\[[\s\S]*?\])\s*;/.exec(html);
  if (m && m[1]) {
    var s = m[1].replace(/,\s*\]/, ']');
    try {
      var arr = JSON.parse(s);
      for (var i = 0; i < arr.length; i++) if (arr[i]) list.push(String(arr[i]));
    } catch (e) {
      var re = /['"]((?:[^'"\\]|\\.)+)['"]/g, qm;
      while ((qm = re.exec(m[1]))) list.push(qm[1].replace(/\\\//g, '/'));
    }
  }
  if (!list.length) {
    var sn = X.sniff(html);
    if (sn) list.push(sn);
  }
  var direct = [], other = [], seen = {};
  for (var j = 0; j < list.length; j++) {
    var raw = String(list[j] || '').replace(/\\\//g, '/').trim();
    if (!raw) continue;
    var full = C.fix(raw);
    if (!full || !/^https?:\/\//i.test(full) || seen[full] || (C.isAdUrl && C.isAdUrl(full))) continue;
    seen[full] = 1;
    var path = full.split(/[?#]/)[0];
    if (/\.(?:m3u8|mp4)$/i.test(path)) direct.push(full);
    else other.push(full);
  }
  var all = direct.concat(other), out = [];
  for (var k = 0; k < all.length; k++) out.push({ title: 'XemPhimGi #' + (k + 1), data: all[k] });
  return out;
}

// 0.1.8: tiêu đề trang ghi "… Vietsub [32/32]" hoặc "… Thuyết Minh [Full]"; YomiHub chọn máy chủ theo loại tiếng ghi trong tên. Ghi hai loại: không đoán.
function pageVoice(h1) {
  var t = String(h1 || '').normalize('NFC').toLowerCase(), v = [];
  if (t.indexOf('vietsub') >= 0) v.push('Vietsub');
  if (t.indexOf('thuyết minh') >= 0) v.push('Thuyết minh');
  if (t.indexOf('lồng tiếng') >= 0) v.push('Lồng tiếng');
  return v.length === 1 ? ' ' + v[0] : '';
}

function execute(url) {
  var u = C.fix(String(url || '').replace(/[?#].*$/, ''));
  var r = C.check(C.get(u, G.req), u);
  var html = String(r.text() || '');
  var out = xpParseSources(html);
  if (!out.length) {
    var fb = X.servers(u);
    if (fb && fb.code === 0 && fb.data) out = fb.data;
  }
  try {
    var film = u.replace(/\/(?:tap-)?[\w-]+\/?$/, '/'), m = /\/(?:tap-)?([\w-]+)\/?$/.exec(u);
    if (film.replace(/^https?:\/\/[^\/]+\/?/, '').length < 2) { film = u; m = null; }
    var doc = film === u ? Html.parse(html, u) : C.html(film, G.req);
    var hs = doc.select('h1, h2'), names = [], all = [], i;
    for (i = 0; i < hs.size() && names.length < 4; i++) {
      var t = String(hs.get(i).text() || '').replace(/\s+/g, ' ').replace(/\s+-\s+XemPhimGi\s*$/i, '').replace(/^Phim\s+/, '').replace(/\s*(?:Vietsub|Thuyết Minh)?\s*\[[^\]]*\]\s*$/i, '').trim();
      if (!t || /^(?:danh sách tập|bình luận|phim liên quan|có thể bạn thích|giới thiệu)/i.test(t) || t.length > 100) continue;
      if (names.indexOf(t) < 0) names.push(t);
    }
    if (names[1] && names[0] && names[0].indexOf(names[1] + ' ') === 0) names[0] = names[0].slice(names[1].length + 1);
    var els = doc.select(G.ch_list);
    for (i = 0; i < els.size(); i++) all.push(els.get(i).text());
    var descEl = doc.select('meta[name=description]').first();
    var desc = descEl ? String(descEl.attr('content') || '') : '';
    var opt = { year: PUB.pageYear(doc) };
    if (!opt.year) {
      var ys = PUB.years(desc);
      if (ys.length) opt.year = ys[0];
    }
    if (/hoạt hình|anime/i.test(desc)) opt.anime = true;
    var h1 = doc.select('h1').first(), voice = pageVoice(h1 ? h1.text() : '');
    for (i = 0; voice && i < out.length; i++) out[i].title += voice;
    PUB.add(out, names, m ? 'tap ' + m[1] : 'Full', all, opt);
  } catch (e) {}
  return out.length ? Response.success(out) : Response.error('XemPhimGi: không tìm thấy nguồn phát cho tập này.');
}
