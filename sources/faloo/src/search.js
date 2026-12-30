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
function fetchSearch(q, p) {
  var url = 'https://wap.faloo.com/search_' + p + '_1.html?t=1&k=' + encGbk(q);
  var res = fetch(url);
  if (!res || !res.ok) return { data: [], next: '' };
  var doc = res.html('gbk');
  var el = doc.select('ul.novelList > li');
  var data = [];
  var seen = {};
  for (var i = 0; i < el.size(); i++) {
    var e = el.get(i);
    var a = e.select('.bl_r1_tit a, a[href*=".html"]').first();
    if (!a) continue;
    var blink = String(a.attr('href') || '').trim();
    if (!blink || !/\/\d+\.html/i.test(blink)) continue;
    if (blink.indexOf('//') === 0) blink = 'https:' + blink;
    else if (blink.charAt(0) === '/') blink = 'https://wap.faloo.com' + blink;
    blink = blink.replace('//wap.faloo.com/', '//b.faloo.com/');
    if (seen[blink]) continue;
    seen[blink] = true;
    var img = e.select('img.cover, img').first();
    var cover = img ? String(img.attr('data-original') || img.attr('src') || '').trim() : '';
    if (cover.indexOf('//') === 0) cover = 'https:' + cover;
    var descEl = e.select('.bl_r1_into a, .bl_r1_into').first();
    data.push({
      name: (a.attr('title') || a.text() || '').trim(),
      link: blink,
      cover: cover,
      description: descEl ? descEl.text().replace(/\s+/g, ' ').trim() : '',
      host: 'https://b.faloo.com'
    });
  }
  var next = data.length >= 10 ? String(parseInt(p, 10) + 1) : '';
  return { data: data, next: next };
}
function execute(key, page) {
  var p = parseInt(page || '1', 10) || 1;
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var r = fetchSearch(q, p);
  if (r.data.length === 0 && p === 1 && /[：:]/.test(q)) {
    r = fetchSearch(q.split(/[：:]/)[0].trim(), p);
  }
  return Response.success(r.data, r.next);
}
