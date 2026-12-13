load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var chapUrl = C.fix(url);
  var res = C.check(C.get(chapUrl, G.req), chapUrl);
  var html = res.text() || '';
  var idM = /id:\s*`(\d+)`/.exec(html);
  var slugM = /nameEn:\s*`([^`]+)`/.exec(html);
  var numM = /currentNumber:\s*`([^`]+)`/.exec(html);
  if (idM && slugM && numM) {
    var sc = '';
    try { sc = res.header ? res.header('set-cookie') : (res.headers && (res.headers['set-cookie'] || res.headers['Set-Cookie']) || ''); } catch (e) {}
    var ck = [], re = /(?:^|,)\s*([A-Za-z0-9_.-]+=[^;,\s]+)/g, m;
    while ((m = re.exec(String(sc || '')))) {
      if (!/^(?:Path|Domain|Expires|Max-Age|SameSite|Priority)=/i.test(m[1])) ck.push(m[1]);
    }
    var hdrs = {
      'Referer': chapUrl,
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': 'application/x-www-form-urlencoded'
    };
    if (ck.length) hdrs['Cookie'] = ck.join('; ');
    var apiRes = C.get(BASE_URL + '/api/chapter/loadAll', {
      method: 'POST',
      headers: hdrs,
      body: 'comicId=' + C.enc(idM[1]) + '&chapterNumber=' + C.enc(numM[1]) + '&nameEn=' + C.enc(slugM[1])
    });
    if (apiRes && apiRes.ok) {
      var j = apiRes.json();
      var r = j && j.result;
      if (r && r.state) {
        if (r.codeState === '01') throw new Error('ĐĂNG NHẬP: Chương này trên Góc Truyện Tranh yêu cầu đăng nhập. Mở chương bằng WebView trong ứng dụng, đăng nhập rồi tải lại.');
        if (r.codeState === '02') throw new Error('ĐĂNG NHẬP: Chương này yêu cầu tài khoản cấp 2+ trên Góc Truyện Tranh.');
        if (Array.isArray(r.data) && r.data.length) {
          return Response.success(r.data.map(function (u) { return C.fix(u); }));
        }
      }
    }
  }
  var doc = Html.parse(html, chapUrl);
  var imgs = doc.select('.img-block img.image, #view-chapter img.image');
  var out = [];
  for (var i = 0; i < imgs.size(); i++) {
    var s = C.img(imgs.get(i));
    if (s && !/\/contents\/images\/logo/i.test(s)) out.push(s);
  }
  if (out.length) return Response.success(out);
  return Response.error('Không lấy được ảnh chương từ ' + chapUrl);
}
