load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var r = C.check(C.get(url, G.req), url);
  var bb = r.text() || '';
  if (/InitMangaEncryptedChapter/i.test(bb) || /\.bin(?:[?#]|$)/i.test(bb)) {
    return Response.error('MÃ HOÁ: BL Bất Tử mã hoá nội dung chương (InitMangaEncryptedChapter). Mở chương bằng WebView trong ứng dụng để xem.');
  }
  return X.pages(url);
}
