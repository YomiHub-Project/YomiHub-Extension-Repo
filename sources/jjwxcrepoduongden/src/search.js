load('config.js');
load('lib_common.js');
load('lib_generic.js');

var __jjGbkRev = null;
function jjGetGbkRev() {
  if (__jjGbkRev) return __jjGbkRev;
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
  __jjGbkRev = map;
  return map;
}

function jjEncGbk(str) {
  var s = String(str || '');
  var map = jjGetGbkRev();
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
      else out += encodeURIComponent(ch);
    }
  }
  return out;
}

function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var q = String(key || '').trim();
  if (!q) return Response.success([], null);
  var p = C.page(page);
  var url = BASE_URL + '/search.php?kw=' + jjEncGbk(q) + '&t=1' + (p > 1 ? '&p=' + p : '');
  var doc = C.html(url, G.req);
  var out = [], seen = {};
  var links = doc.select('a[href*="onebook.php?novelid="]');
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var href = C.fix(a.attr('href') || '');
    var m = /novelid=(\d+)/.exec(href);
    if (!m) continue;
    var nid = m[1];
    if (seen[nid]) continue;
    var name = String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (!name) continue;
    seen[nid] = 1;
    var row = a.parent ? a.parent() : null; // vBook: no parent()
    var author = '';
    if (row) {
      var tr = row.parent ? row.parent() : null;
      var au = (tr && tr.select('a[href*="oneauthor.php"]').first()) || row.select('a[href*="oneauthor.php"]').first();
      if (au) author = String(au.text() || '').replace(/\s+/g, ' ').trim();
    }
    out.push({
      name: name,
      link: BASE_URL + '/onebook.php?novelid=' + nid,
      cover: '',
      description: author,
      host: BASE_URL
    });
  }
  var hasNext = false;
  var pLinks = doc.select('a[href*="page="], a[href*="&p="]');
  for (var j = 0; j < pLinks.size(); j++) {
    var ph = pLinks.get(j).attr('href') || '';
    var pm = /(?:page|p)=(\d+)/.exec(ph);
    if (pm && parseInt(pm[1], 10) > p) { hasNext = true; break; }
  }
  return Response.success(out, C.next(hasNext && out.length > 0, p));
}
