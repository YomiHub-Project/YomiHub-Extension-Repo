load('config.js');
load('lib_common.js');
load('lib_generic.js');

function sbUtf8Bytes(s) {
  var n = 0;
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) { n += 4; i += 1; }
    else n += 3;
  }
  return n;
}

// www.haiboluo.com (EmpireCMS) checks strlen() in UTF-8 bytes (2..20 bytes).
// Trim long titles on a full character boundary so 7+ CJK-char queries still work.
function sbTrimUtf8Bytes(s, maxBytes) {
  var out = '', used = 0;
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    var ch = s.charAt(i);
    var b = 3;
    if (c < 0x80) b = 1;
    else if (c < 0x800) b = 2;
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      b = 4;
      ch = s.charAt(i) + s.charAt(i + 1);
      i += 1;
    }
    if (used + b > maxBytes) break;
    out += ch;
    used += b;
  }
  return out;
}

function execute(key, page) {
  var p = C.page(page);
  if (C.isUrl(key)) {
    var u = String(key).trim();
    if (/\/list_(\d+)(?:_\d+)?\/?$/i.test(u)) {
      if (p > 1) u = u.replace(/\/list_(\d+)(?:_\d+)?\/?$/i, '/list_$1_' + p + '/');
      var gDoc = C.html(C.fix(u), G.req);
      var gItems = X.items(gDoc, '');
      var gHasNext = gDoc.select("a[href*='_" + (p + 1) + "/']").size() > 0;
      return Response.success(gItems, C.next(gHasNext && gItems.length > 0, p));
    }
    return X.search(key, page);
  }
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  if (p > 1) return Response.success([], '');

  var qBytes = sbUtf8Bytes(q);
  if (qBytes < 2) {
    return Response.error('Từ khóa tìm kiếm quá ngắn: haiboluo.com yêu cầu ít nhất 2 byte (khoảng 2 ký tự Latin hoặc 1 chữ Hán).');
  }
  if (qBytes > 20) {
    q = sbTrimUtf8Bytes(q, 20).trim();
    if (sbUtf8Bytes(q) < 2) {
      return Response.error('Từ khóa tìm kiếm không hợp lệ (haiboluo.com chỉ nhận 2~20 byte UTF-8).');
    }
  }

  // www.shubenshu.com 301-redirects to www.haiboluo.com, which drops POST bodies in most HTTP clients.
  var searchBase = /shubenshu\.com/i.test(BASE_URL) ? 'https://www.haiboluo.com' : BASE_URL;
  var r = fetch(searchBase + '/e/search/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Referer': searchBase + '/'
    },
    body: 'show=title,ftitle,writer&keyboard=' + encodeURIComponent(q)
  });

  // Follow relative 302 redirect (Location: result/?searchid=...) with GET if the client did not auto-follow.
  if (r && (r.status === 301 || r.status === 302 || r.status === 303)) {
    var loc = '';
    try { loc = r.header ? r.header('location') : (r.headers && (r.headers.location || r.headers.Location) || ''); } catch (e) {}
    if (loc) {
      var nextUrl = /^https?:/i.test(loc) ? loc : (loc.charAt(0) === '/' ? searchBase + loc : searchBase + '/e/search/' + loc);
      r = fetch(nextUrl, { headers: { 'Referer': searchBase + '/' } });
    }
  }

  if (!r || !r.ok) {
    return Response.error('Tìm kiếm thất bại (HTTP ' + (r ? r.status : 0) + ')');
  }
  var doc = r.html();
  var bodyTxt = String(doc.text() || '');
  if (/没有搜索到相关的内容/.test(bodyTxt)) {
    return Response.success([], '');
  }
  if (/系统限制的搜索关键字/.test(bodyTxt)) {
    return Response.error('Từ khóa không hợp lệ: haiboluo.com chỉ nhận 2~20 byte UTF-8 (khoảng 1–6 chữ Hán hoặc 2–20 ký tự Latin).');
  }
  if (/搜索间隔|间隔时间/.test(bodyTxt)) {
    return Response.error('QUÁ NHANH: haiboluo.com giới hạn tần suất tìm kiếm, vui lòng đợi vài giây rồi thử lại.');
  }

  var heading = String(doc.select('#hotcontent h2, .rank h2').text() || '');
  var title = String(doc.select('title').text() || '');
  var items = X.items(doc, 's_');
  if (!items.length && !/高级搜索|搜索|有关的小说/.test(heading + ' ' + title)) {
    return Response.error('Trang tìm kiếm không trả kết quả hợp lệ (tiêu đề: ' + (title || 'trống') + '; có thể bị giới hạn tần suất hoặc chuyển về trang chủ).');
  }
  for (var i = 0; i < items.length; i++) {
    if (items[i].cover && !/^https?:/i.test(items[i].cover)) {
      items[i].cover = C.fix(items[i].cover);
    }
  }
  return Response.success(items, '');
}
