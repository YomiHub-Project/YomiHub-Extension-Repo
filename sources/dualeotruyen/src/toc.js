load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = C.fix(url);
  var r = C.check(C.get(u, G.req), u);
  var body = r.text() || '';
  var doc = Html.parse(body, u);
  var els = doc.select(G.ch_list || '.chapter-table tbody tr td a');
  var out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = C.fix(a.attr('href'));
    if (!href || seen[href]) continue;
    var nameEl = a.select('span.hidden-sm.hidden-xs').first();
    var name = String((nameEl ? nameEl.text() : a.text()) || '').replace(/\s+/g, ' ').trim();
    if (!name) continue;
    seen[href] = 1;
    out.push({ name: name, url: href, host: BASE_URL });
  }
  if (out.length > 0) {
    if (G.ch_reverse) out.reverse();
    return Response.success(out);
  }
  if (/class=["'][^"']*\bauth-protected\b|Nội dung này yêu cầu đăng nhập|Bạn cần đăng nhập để đọc|Vui lòng đăng nhập để xem chapter/i.test(body)) {
    return Response.error('ĐĂNG NHẬP: Trang Dưa Leo Truyện yêu cầu đăng nhập để xem danh sách chương. Mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
  }
  return Response.error('ĐĂNG NHẬP: Không tìm thấy chương công khai cho truyện này (truyện có thể chưa đăng chương hoặc chỉ hiện sau khi đăng nhập). Mở nguồn bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
}
