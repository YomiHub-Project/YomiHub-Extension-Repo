load('config.js');
load('lib_common.js');
function execute(url) {
  var r = SN.parse(url, 'text%7Cdisplaytitle%7Ccategories');
  var doc = Html.parse(r.text, BASE_URL), desc = [], ps = doc.select('p');
  for (var i = 0; i < ps.size() && desc.join('').length < 900; i++) { var t = ps.get(i).text().trim(); if (t.length > 40) desc.push(t); }
  var cats = (r.categories || []).map(function (c) { return String(c.category).replace(/_/g, ' '); });
  var self = SN.items([r.title])[0];
  return Response.success({
    name: String(r.displaytitle || r.title).replace(/<[^>]+>/g, '').trim(),
    cover: self ? self.cover : '', author: '', description: desc.join('\n'), detail: '',
    ongoing: cats.indexOf('Hoàn thành') < 0,
    genres: cats.filter(function (c) { return SN.genres[c]; }).map(function (c) { return { title: SN.genres[c], input: 'cat:' + c, script: 'browse.js' }; }),
    host: BASE_URL
  });
}
