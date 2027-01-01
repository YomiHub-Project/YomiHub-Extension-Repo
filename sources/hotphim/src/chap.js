load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.7: trích luồng trực tiếp videoSource trên trang (đứng trước, đủ tên miền) để khử trùng với kho phim công khai, và truyền năm/thể loại cho PUB.add
function hpDirectStream(html) {
  var m = /\bvideoSource\s*=\s*['"]((?:[^'"\\]|\\.)+)['"]/i.exec(html);
  var raw = m ? m[1].replace(/\\\//g, '/') : '';
  if (!raw) raw = X.sniff(html);
  if (!raw) return '';
  var full = C.fix(raw.trim());
  if (!full || !/^https?:\/\//i.test(full) || (C.isAdUrl && C.isAdUrl(full))) return '';
  return full;
}

function execute(url) {
  var u = C.fix(String(url || '').replace(/[?#].*$/, ''));
  var r = C.check(C.get(u, G.req), u);
  var html = String(r.text() || '');
  var direct = hpDirectStream(html);
  var out = direct ? [{ title: 'HotPhim (HLS)', data: direct }] : [];
  if (!out.length) {
    var fb = X.servers(u);
    if (fb && fb.code === 0 && fb.data) out = fb.data;
  }
  try {
    var film = u.replace(/\/(?:tap-)?[\w-]+\/?$/, '/'), m = /\/(?:tap-)?([\w-]+)\/?$/.exec(u);
    if (film.replace(/^https?:\/\/[^\/]+\/?/, '').length < 2) { film = u; m = null; }
    var doc = film === u ? Html.parse(html, u) : C.html(film, G.req);
    var h = doc.select('h1, h2'), names = [], all = [], i;
    for (i = 0; i < h.size() && names.length < 4; i++) {
      var ht = String(h.get(i).text() || '').replace(/\s+/g, ' ').replace(/\s+-\s+Hot Phim\s*$/i, '').replace(/^Phim\s+/, '').replace(/\s*(?:Vietsub|Thuyết Minh)?\s*\[[^\]]*\]\s*$/i, '').trim();
      if (!ht || /^(?:giới thiệu|nội dung|điểm đặc sắc|vì sao|thông tin|bình luận|phim liên quan|danh sách tập)/i.test(ht) || ht.length > 100) continue;
      // h2 chỉ nhận khi là tên của chính phim này (nằm trong h1), không lấy tên phim khác trên trang
      if (i && names.length && !names.some(function (n) { return n.indexOf(ht) >= 0; }) && !/^h1$/i.test(h.get(i).tagName ? h.get(i).tagName() : '')) continue;
      if (names.indexOf(ht) < 0) names.push(ht);
    }
    // "Trục Ngọc Pursuit Of Jade" cạnh "Trục Ngọc": phần còn lại là tên gốc
    if (names[1] && names[0] && names[0].indexOf(names[1] + ' ') === 0) names[0] = names[0].slice(names[1].length + 1);
    var els = doc.select(G.ch_list);
    for (i = 0; i < els.size(); i++) all.push(els.get(i).text());
    var tagEl = doc.select('.hl-tags').first();
    var tagText = tagEl ? String(tagEl.text() || '') : '';
    var opt = { year: PUB.pageYear(doc) };
    if (!opt.year && tagText) {
      var ys = PUB.years(tagText);
      if (ys.length) opt.year = ys[0];
    }
    if (/hoạt hình|anime/i.test(tagText)) opt.anime = true;
    PUB.add(out, names, m ? 'tap ' + m[1] : 'Full', all, opt);
  } catch (e) {}
  return out.length ? Response.success(out) : Response.error('HotPhim: không tìm thấy nguồn phát cho tập này.');
}
