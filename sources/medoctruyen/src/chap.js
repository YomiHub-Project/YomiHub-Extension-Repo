load('config.js');
load('lib_common.js');
function execute(url) {
  var s = MEDOC.parts(url);
  if (!s || !s.no) return Response.error('URL chương Mê Đọc Truyện không hợp lệ');
  var page = BASE_URL + '/truyen/' + s.slug + '/chuong/' + s.no, body = String(C.check(C.get(page), page).text() || '');
  // Chữ của chương nằm trong một thẻ div, các đoạn cách nhau bằng dòng trống: đọc từ mã trang để không mất dấu xuống dòng.
  var m = /<div class="than-chuong[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(body);
  var lines = m ? m[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').split(/\n+/) : [], out = [];
  for (var i = 0; i < lines.length; i++) if (lines[i].trim()) out.push('<p>' + lines[i].trim() + '</p>');
  if (!out.length) return Response.error('Trang không trả nội dung chương này (có thể chương cần mở khoá trên trang gốc).');
  var h = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(body);
  return Response.success(out.join('\n'), 'Chương ' + s.no + (h ? ': ' + Html.parse(h[1]).text() : ''));
}
