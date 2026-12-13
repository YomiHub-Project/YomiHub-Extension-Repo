load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = C.check(C.get(C.fix(url), G.req), url);
  var raw = res.text('gbk') || '';
  var start = raw.indexOf('<div class="toplink">');
  if (start >= 0) {
    var topEnd = raw.indexOf('</div>', start);
    start = topEnd >= 0 ? topEnd + 6 : start;
    var s4 = raw.indexOf('style4.js', start);
    if (s4 >= 0 && s4 - start < 1500) start = s4;
    var tblEnd = raw.indexOf('</tr></table>', start);
    while (tblEnd >= 0 && tblEnd - start < 600) {
      start = tblEnd + 13;
      tblEnd = raw.indexOf('</tr></table>', start);
    }
    var brIdx = raw.indexOf('<br', start);
    if (brIdx >= 0 && brIdx - start < 300) start = brIdx;
  } else {
    start = 0;
  }
  var end = raw.indexOf('<div class="bottomlink">', start);
  if (end < 0) end = raw.indexOf('<!-- 翻页', start);
  if (end < 0) end = raw.length;
  var slice = raw.slice(start, end)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<table[\s\S]*?<\/table>/gi, '')
    .replace(/<center[\s\S]*?<\/center>/gi, '')
    .replace(/<\/?div[^>]*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&emsp;/g, ' ');
  var lines = slice.split(/\n+/).map(function (l) {
    return l.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }).filter(function (l) {
    return l && !/^返回目录|^上一章|^下一章/.test(l);
  });
  var html = lines.map(function (l) {
    return '<p>' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>';
  }).join('');
  if (lines.join('').length >= 30) return Response.success(html);
  return X.text(url);
}
