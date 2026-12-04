load('config.js');
load('lib_common.js');
load('lib_madara.js');
function execute(url) {
  var doc = C.html(url);
  var h1 = doc.select('h1.xt-story-title').first();
  if (!h1) return M.detail(url);
  var name = h1.text().trim();
  var cover = C.img(doc.select('.xt-cover-box img').first()) || doc.select('meta[property="og:image"]').attr('content') || '';
  var author = doc.select('.xt-meta-row a[href*="/tacgia/"]').text().trim();
  var descEl = doc.select('#xtSynopsisBody, .xt-synopsis-body').first();
  var desc = descEl ? String(descEl.text() || '').trim() : (doc.select('meta[name="description"]').attr('content') || '').trim();
  var genres = [], seenG = {};
  doc.select('.xt-meta-row a[href*="/theloai/"]').forEach(function (a) {
    var t = String(a.text() || '').trim(), h = C.fix(a.attr('href'));
    if (t && h && !seenG[h]) { seenG[h] = 1; genres.push({ title: t, input: h, script: 'search.js' }); }
  });
  var statusTxt = doc.select('.xt-meta-row .badge-full, .xt-meta-row .badge').text().trim();
  var ongoing = !/hoàn thành|full/i.test(statusTxt);
  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    detail: statusTxt,
    ongoing: ongoing,
    genres: genres,
    host: BASE_URL
  });
}
