load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute() {
  var out = [], seen = {};
  var add = function (title, url) {
    if (!title || !url || seen[url]) return;
    seen[url] = 1;
    out.push({ title: title, input: url, script: 'browse.js' });
  };
  try {
    var doc = C.html(BASE_URL + '/modules/article/articlelist.php?fullflag=0', G.req);
    var links = doc.select("a[href*='articlelist.php?class=']");
    for (var i = 0; i < links.size(); i++) {
      var a = links.get(i);
      var title = String(a.text() || '').replace(/\s+/g, '').trim();
      var href = String(a.attr('href') || '');
      var cm = /[?&]class=(\d+)/.exec(href);
      if (!title || !cm) continue;
      add(title, '/modules/article/articlelist.php?class=' + cm[1] + '[&page={p}]');
    }
  } catch (e) {}
  if (!out.length) {
    add('文学', '/modules/article/articlelist.php?class=24[&page={p}]');
    add('文史', '/modules/article/articlelist.php?class=25[&page={p}]');
    add('经管', '/modules/article/articlelist.php?class=26[&page={p}]');
    add('社科', '/modules/article/articlelist.php?class=27[&page={p}]');
    add('教育', '/modules/article/articlelist.php?class=28[&page={p}]');
    add('影视', '/modules/article/articlelist.php?class=29[&page={p}]');
    add('悬疑', '/modules/article/articlelist.php?class=30[&page={p}]');
    add('生活', '/modules/article/articlelist.php?class=31[&page={p}]');
  }
  add('连载中', '/modules/article/articlelist.php?fullflag=0[&page={p}]');
  add('已完成', '/modules/article/articlelist.php?fullflag=1[&page={p}]');
  return Response.success(out);
}
