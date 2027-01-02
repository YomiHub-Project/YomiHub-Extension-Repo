load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = C.check(C.get(url, G.req), url);
  var html = String(res.text() || '');
  var re = /streamController\.enqueue\(("(?:\\.|[^"\\])*")\)/g;
  var chunks = '', match;
  while ((match = re.exec(html))) {
    try { chunks += JSON.parse(match[1]); } catch (e) {}
  }
  if (chunks) {
    try {
      var values = JSON.parse(chunks);
      var key = values.indexOf('contentUrls');
      if (key >= 0) {
        var field = '_' + key;
        for (var i = 0; i < values.length; i++) {
          var item = values[i];
          if (!item || typeof item !== 'object' || Array.isArray(item) || !Object.prototype.hasOwnProperty.call(item, field)) continue;
          var indices = values[item[field]];
          if (!Array.isArray(indices)) continue;
          var pages = [];
          for (var j = 0; j < indices.length; j++) {
            var image = values[indices[j]];
            if (typeof image === 'string' && /^https?:\/\//i.test(image)) pages.push(image);
          }
          if (pages.length && pages.length === indices.length) return Response.success(pages);
        }
      }
    } catch (e) {}
  }
  if (/data:image\/gif;base64/i.test(html)) return Response.error('Không tải đủ ảnh chương. Mở chương bằng WebView trong ứng dụng.');
  return X.pages(url);
}
