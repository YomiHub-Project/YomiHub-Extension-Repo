load('config.js');
load('lib_common.js');
load('lib_generic.js');

function collectChapters(doc, out, seen) {
  var els = doc.select("#chpagedlist a[href*='/novel/'], ul.chapter-list a[href*='/novel/']");
  var added = 0;
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = C.fix(a.attr('href'));
    if (!href || /fy\.php/i.test(href) || !/\/novel\/[^\/]+\.html(?:[?#]|$)/i.test(href)) continue;
    if (seen[href]) continue;
    var titleEl = a.select('.chapter-title').first();
    var chNoEl = a.select('.chapter-no').first();
    var name = titleEl ? String(titleEl.text() || '').trim() : String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (chNoEl && titleEl) {
      var no = String(chNoEl.text() || '').trim();
      if (no && name.indexOf(no) < 0) name = no + ' ' + name;
    }
    if (!name) name = a.attr('title') || href;
    seen[href] = 1;
    out.push({ name: name, url: href, host: BASE_URL });
    added++;
  }
  return added;
}

function execute(url) {
  var doc = C.html(url, G.req);
  var out = [], seen = {};
  collectChapters(doc, out, seen);

  var maxPage = 0, wjm = '';
  var pLinks = doc.select(".pagination a[href*='fy.php']");
  for (var i = 0; i < pLinks.size(); i++) {
    var href = String(pLinks.get(i).attr('href') || '');
    var mp = /[?&]page=(\d+)/i.exec(href);
    var mw = /[?&]wjm=([^&#]+)/i.exec(href);
    if (mp) {
      var n = parseInt(mp[1], 10);
      if (!isNaN(n) && n > maxPage) maxPage = n;
    }
    if (mw && !wjm) wjm = mw[1];
  }

  if (wjm && maxPage > 0) {
    var cap = Math.min(maxPage, 100);
    for (var p = 1; p <= cap; p++) {
      var pageUrl = BASE_URL + '/e/extend/fy.php?page=' + p + '&wjm=' + encodeURIComponent(wjm);
      try {
        var pDoc = C.html(pageUrl, G.req);
        collectChapters(pDoc, out, seen);
      } catch (e) {}
    }
  }

  var allNum = out.length > 1;
  var nums = [];
  for (var j = 0; j < out.length; j++) {
    var nm = /_(\d+)\.html(?:[?#]|$)/i.exec(out[j].url);
    if (!nm) { allNum = false; break; }
    nums.push({ idx: j, n: parseInt(nm[1], 10), item: out[j] });
  }
  if (allNum) {
    nums.sort(function (a, b) { return a.n - b.n || a.idx - b.idx; });
    out = nums.map(function (x) { return x.item; });
  }
  return Response.success(out);
}
