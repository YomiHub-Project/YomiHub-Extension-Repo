load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var u = String(url || '').trim();
  var sid = MEDOC.queryParam(u, 'sid');
  var cid = MEDOC.queryParam(u, 'cid');

  // 1) Try HTML page first (avoids triggering API read rate limit when SSR includes text)
  var cleanUrl = u.replace(/[?#].*$/, '');
  try {
    var r = C.get(cleanUrl);
    if (r && r.ok) {
      var doc = r.html();
      var els = doc.select("p[class*='mb-[1.2em]'], div.whitespace-pre-line");
      if (els && els.size() > 0) {
        var htmlParts = [];
        var totalLen = 0;
        for (var i = 0; i < els.size(); i++) {
          var t = String(els.get(i).text() || '').trim();
          if (t) {
            totalLen += t.length;
            htmlParts.push('<p>' + MEDOC.escapeHtml(t) + '</p>');
          }
        }
        if (totalLen >= 80) {
          var hTitle = doc.select('h1').first();
          return Response.success(htmlParts.join('\n'), hTitle ? String(hTitle.text() || '').trim() : '');
        }
      }
    }
  } catch (e) {}

  // 2) Resolve sid & cid if missing (for legacy /{slug}/chuong-{n} bookmarks)
  if (!sid || !cid) {
    var slug = MEDOC.slugFromUrl(cleanUrl);
    var cm = /\/chuong-(\d+)\/?$/i.exec(cleanUrl);
    if (slug && cm) {
      var targetNum = parseInt(cm[1], 10);
      try {
        var sRes = MEDOC.api('/api/stories/by-slug/' + encodeURIComponent(slug));
        if (sRes && sRes.data && sRes.data.id) {
          sid = sRes.data.id;
          var estPage = Math.max(1, Math.floor((targetNum - 1) / 100) + 1);
          var pagesToTry = [estPage];
          if (estPage > 1) pagesToTry.push(estPage - 1);
          for (var pi = 0; pi < pagesToTry.length && !cid; pi++) {
            var lRes = MEDOC.api('/api/stories/' + encodeURIComponent(sid) + '/chapters?page=' + pagesToTry[pi] + '&page_size=100');
            var list = lRes && lRes.data || [];
            for (var li = 0; li < list.length; li++) {
              if (Number(list[li].chapter_number) === targetNum) {
                cid = String(list[li].id);
                break;
              }
            }
          }
        }
      } catch (e2) {}
    }
  }

  // 3) Read via JSON API (never bypass lock / rate limit)
  if (!sid || !cid) {
    return Response.error('Không xác định được mã chương Mê Đọc Truyện');
  }
  var apiUrl = BASE_URL + '/api/stories/' + encodeURIComponent(sid) + '/chapters/' + encodeURIComponent(cid);
  var ar = fetch(apiUrl, { headers: { 'Referer': BASE_URL + '/' } });
  if (ar.status === 429) {
    return Response.error('Giới hạn tốc độ đọc của Mê Đọc Truyện (HTTP 429). Vui lòng đợi vài giây rồi tải lại chương.');
  }
  if (ar.status === 401 || ar.status === 403) {
    return Response.error('Chương này yêu cầu đăng nhập hoặc mở khoá trên ' + BASE_URL + '.');
  }
  if (!ar.ok) {
    return Response.error('Không tải được nội dung chương (HTTP ' + ar.status + ')');
  }
  var data;
  try {
    var json = ar.json();
    data = json && json.data;
  } catch (e3) {
    return Response.error('Dữ liệu nội dung chương không hợp lệ');
  }
  if (!data) return Response.error('Nội dung chương trống');
  if (data.is_locked) {
    return Response.error('Chương này bị khoá trên Mê Đọc Truyện' + (data.lock_reason ? ' (' + data.lock_reason + ')' : '') + '. Vui lòng mở bằng WebView/đăng nhập tại ' + BASE_URL + '.');
  }
  var html = MEDOC.textToHtml(data.content || '');
  if (!html) return Response.error('Nội dung chương trống');
  var chapTitle = data.title ? ('Chương ' + data.chapter_number + ': ' + data.title) : '';
  return Response.success(html, chapTitle);
}
