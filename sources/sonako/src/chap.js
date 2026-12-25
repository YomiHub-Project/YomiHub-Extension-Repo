load('config.js');
load('lib_common.js');
function execute(url) {
  var doc = Html.parse(SN.parse(url, 'text').text, BASE_URL);
  doc.select('script, style, noscript, .navbox, .toc, .printfooter, .mw-editsection').remove();
  var imgs = doc.select('img'); // illustrations are lazy-loaded: the real address is in data-src
  for (var i = 0; i < imgs.size(); i++) { var src = C.img(imgs.get(i)); if (src) imgs.get(i).attr('src', src.replace(/\/scale-to-width-down\/\d+/, '')); } // full size
  return Response.success(doc.select('body').html());
}
