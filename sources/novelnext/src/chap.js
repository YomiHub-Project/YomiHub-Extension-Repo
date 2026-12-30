load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var h = { 'Referer': BASE_URL + '/' };
  var r = fetch(url, { headers: h });
  for (var tries = 0; r && r.status === 429 && tries < 3; tries++) {
    var body429 = r.text() || '';
    if (/Just a moment|Attention Required|cf-turnstile|Verifying you are human|cf_chl/i.test(body429.slice(0, 20000))) break;
    sleep(1500 * (tries + 1));
    r = fetch(url, { headers: h });
  }
  if (r && r.status === 429 && !/Just a moment|Attention Required|cf-turnstile|Verifying you are human|cf_chl/i.test((r.text() || '').slice(0, 20000))) {
    return Response.error('HTTP 429: ' + BASE_URL + ' đang giới hạn tần suất yêu cầu (nginx rate limit). Đợi vài giây rồi tải lại chương.');
  }
  r = C.check(r, url);
  var body = r.text() || '';
  var doc = Html.parse(body, url);
  var el = doc.select(G.content || '#chr-content, #chapter-content').first();
  if (!el) {
    if (/cf_chl|challenge-platform|cf-turnstile|Just a moment/i.test(body.slice(0, 20000))) {
      throw new Error('CLOUDFLARE: trang ' + BASE_URL + ' yêu cầu xác minh. Mở chương bằng WebView trong ứng dụng, đợi qua bước kiểm tra rồi tải lại.');
    }
    return Response.error('Không tìm thấy nội dung chương (' + r.status + ', ' + body.length + ' ký tự)');
  }
  return Response.success(C.cleanContent(el), X.pick(doc, G.c_title || 'h1 || h2'));
}
