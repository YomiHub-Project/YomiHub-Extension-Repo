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
  if (C.isUrl(q)) return X.search(q, page);
  var res = C.check(C.get(BASE_URL + '/modules/article/search.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Referer': BASE_URL + '/' },
    body: 'searchtype=articlename&searchkey=' + encGbk(q)
  }), BASE_URL + '/modules/article/search.php');
  var doc = res.html('gbk');
  var items = X.items(doc, 's_');
  if (items.length === 0 && /\/bookinfo\//i.test(res.url || '')) {
    var name = X.pick(doc, G.d_title || 'h1');
    if (name) {
      items.push({
        name: name,
        link: res.url,
        cover: C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content')),
        description: X.pick(doc, G.d_desc || 'meta[name=description]@content'),
        host: BASE_URL
      });
    }
  }
  return Response.success(items, '');
}
