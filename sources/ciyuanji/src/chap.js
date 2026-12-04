load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('crypto.js');
function execute(url) {
  var pp = cyNextData(C.fix(url));
  var cc = pp.chapterContent || {};
  var enc = String(cc.content || "").replace(/\r|\n/g, "");
  if (!enc) return Response.error("Chương VIP cần đăng nhập tại " + BASE_URL);
  var key = CryptoJS.enc.Utf8.parse("ZUreQN0Epkpxh3pooWOgixjTfPwumCTYWzYTQ7SMgDnqFLQ1s9tqpVhkGf02we89moQwhSQ07DVzc3LWupRgbVvm29aYeY7zyFN");
  var txt = CryptoJS.DES.decrypt(enc, key, { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 }).toString(CryptoJS.enc.Utf8);
  if (!txt || !txt.trim()) return Response.error("Không giải mã được nội dung chương (có thể là chương VIP)");
  return Response.success(txt.trim().replace(/\r?\n/g, "<br>"), String(cc.chapterName || ""));
}
