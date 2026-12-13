var BASE_URL = "https://xtruyen.vn";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var MADARA = {"path": "truyen", "novel": true};
// XTruyện = giao diện xt-* (trước đây là Madara): thẻ truyện là article.xt-archive-item, phân trang bằng ?page=N,
// mục lục chia nhóm 200 chương (details.xt-chap-group), nhóm đầu có sẵn trong HTML.
// 0.1.2: tiêu đề chương trên trang bị mã hoá thực thể 2 lần ("Hồn Nguy&amp;ecirc;n", "&amp;nbsp;") → giải mã phần còn sót
var XT_ENT = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', acirc: 'â', Acirc: 'Â', ecirc: 'ê', Ecirc: 'Ê', ocirc: 'ô', Ocirc: 'Ô', agrave: 'à', aacute: 'á', atilde: 'ã', egrave: 'è', eacute: 'é', igrave: 'ì', iacute: 'í', ograve: 'ò', oacute: 'ó', otilde: 'õ', ugrave: 'ù', uacute: 'ú', yacute: 'ý', Agrave: 'À', Aacute: 'Á', Eacute: 'É', Oacute: 'Ó', Uacute: 'Ú' };
function xtText(t) {
  return String(t || '').replace(/&(#\d+|[a-zA-Z]+);/g, function (m, k) {
    if (k.charAt(0) === '#') return String.fromCharCode(parseInt(k.slice(1), 10));
    return XT_ENT.hasOwnProperty(k) ? XT_ENT[k] : m;
  }).replace(/\s+/g, ' ').trim();
}
function xtList(doc) {
  var els = doc.select('article.xt-archive-item, div.popular-item-wrap'), out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var e = els.get(i), a = e.select('h3.xt-archive-title a, .widget-title a').first() || e.select('a[href*="/truyen/"]').first() || e.select('a').first();
    if (!a) continue;
    var link = C.fix(a.attr('href')), name = xtText(a.text() || a.attr('title') || '');
    if (!link || !name || seen[link]) continue;
    seen[link] = 1;
    var last = e.select('.xt-archive-chap a, .list-chapter a.btn-link').first();
    out.push({ name: name, link: link, cover: C.img(e.select('img').first()), description: last ? xtText(last.text()) : '', host: BASE_URL });
  }
  return out;
}
function xtPage(url, p) {
  var n = C.page(p);
  var doc = C.html(url + (n > 1 ? (url.indexOf('?') > 0 ? '&' : '?') + 'page=' + n : ''));
  var items = xtList(doc);
  if (!items.length) items = M.list(doc);
  var picker = doc.select('#archivePagePicker').first();
  var more = false;
  if (picker) {
    var cur = parseInt(picker.attr('data-current') || String(n), 10);
    var tot = parseInt(picker.attr('data-total') || '1', 10);
    if (!isNaN(cur) && !isNaN(tot) && cur < tot) more = true;
  }
  if (!more) more = doc.select('nav.pagination a[href*="page=' + (n + 1) + '"], ul.pagination a[href*="page=' + (n + 1) + '"]').size() > 0;
  return Response.success(items, C.next(more && items.length > 0, p));
}
