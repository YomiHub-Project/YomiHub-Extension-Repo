load('config.js');
load('lib_common.js');
load('lib_generic.js');

var __gbkRev = null;
function getGbkRev() {
  if (__gbkRev) return __gbkRev;
  var map = {};
  var c;
  if (typeof __GBK_TABLE === 'string' && __GBK_TABLE.length > 1000) {
    var idx = 0;
    for (var b1 = 0x81; b1 <= 0xfe; b1++) {
      for (var b2 = 0x40; b2 <= 0xfe; b2++) {
        if (b2 === 0x7f) continue;
        c = __GBK_TABLE.charAt(idx++);
        if (c && c !== '\ufffd' && !map[c]) map[c] = [b1, b2];
      }
    }
  } else if (typeof TextDecoder === 'function') {
    var dec = new TextDecoder('gbk');
    var buf = new Uint8Array(2);
    for (var hi = 0x81; hi <= 0xfe; hi++) {
      buf[0] = hi;
      for (var lo = 0x40; lo <= 0xfe; lo++) {
        if (lo === 0x7f) continue;
        buf[1] = lo;
        c = dec.decode(buf);
        if (c && c.length === 1 && c !== '\ufffd' && !map[c]) map[c] = [hi, lo];
      }
    }
  }
  __gbkRev = map;
  return map;
}

function encGbk(str) {
  var s = String(str || '');
  try {
    if (typeof java !== 'undefined' && java.net && java.net.URLEncoder) {
      return String(java.net.URLEncoder.encode(s, 'GBK'));
    }
  } catch (e) {}
  var map = getGbkRev();
  var out = '';
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    var code = s.charCodeAt(i);
    if (code < 0x80) {
      if (/[A-Za-z0-9\-_.~]/.test(ch)) out += ch;
      else if (ch === ' ') out += '+';
      else out += '%' + (code < 16 ? '0' : '') + code.toString(16).toUpperCase();
    } else {
      var pair = map[ch];
      if (pair) out += '%' + pair[0].toString(16).toUpperCase() + '%' + pair[1].toString(16).toUpperCase();
    }
  }
  return out;
}

function execute(key, page) {
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var enc = encGbk(q);
  if (!enc) return Response.success([], '');
  var url = BASE_URL + '/modules/article/search.php?searchtype=articlename&searchkey=' + enc;
  var res = C.check(C.get(url), url);
  var doc = res.html('gbk');
  var out = [], seen = {};

  var bodyText = String(doc.text() || '');
  var errM = /错误原因[:：]\s*([^\n\r]+?)(?:\s*请\s*返\s*回|$)/.exec(bodyText);
  if (/出现错误/.test(String(doc.select('title').text() || '')) || errM) {
    return Response.error(errM ? errM[1].trim() : 'Tìm kiếm lỗi trên zuanqianyi.com (cần tối thiểu 2 chữ Hán / 4 byte GBK)');
  }

  if (/articleinfo\.php/i.test(res.url || '') || doc.select('h3.book_name').size() > 0) {
    var title = String(X.pick(doc, G.d_title) || '').trim();
    if (title) {
      var cover = normZqyUrl(X.pick(doc, G.d_cover));
      var author = String(X.pick(doc, G.d_author) || '').replace(/^上传者[:：]\s*/, '').trim();
      out.push({
        name: title,
        link: toBookInfoUrl(res.url || url),
        cover: cover,
        description: author,
        host: BASE_URL
      });
    }
    return Response.success(out, '');
  }

  var rows = doc.select('table tr');
  for (var i = 0; i < rows.size(); i++) {
    var tr = rows.get(i);
    var a = tr.select('td a[href*=articleinfo]').first();
    if (!a) continue;
    var link = toBookInfoUrl(a.attr('href'));
    var name = String(a.text() || '').trim();
    if (!link || !name || seen[link]) continue;
    seen[link] = 1;
    var idm = /[?&]id=(\d+)/.exec(link);
    var tds = tr.select('td');
    var author = tds.size() > 2 ? String(tds.get(2).text() || '').trim() : '';
    out.push({
      name: name,
      link: link,
      cover: idm ? zqyCover(idm[1]) : '',
      description: author,
      host: BASE_URL
    });
  }
  return Response.success(out, '');
}
