load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(url) {
  var doc = C.html(url, G.req);
  var imgs = doc.select(G.pages || '.page-chapter img, .content_detail img, img.lazy');
  var out = [];
  for (var i = 0; i < imgs.size(); i++) {
    var el = imgs.get(i);
    var src = C.img(el);
    var cdn = C.fix(el.attr('data-cdn') || '');
    var fb = C.fix(el.attr('data-fb') || '');
    // i.hinhgg.com returns HTTP 503; prefer data-cdn / data-fb when primary URL points there
    if ((!src || /hinhgg\.com/i.test(src)) && cdn && !/hinhgg\.com/i.test(cdn)) src = cdn;
    else if ((!src || /hinhgg\.com/i.test(src)) && fb && !/hinhgg\.com/i.test(fb)) src = fb;
    if (src && !(C.isAdBannerImg && C.isAdBannerImg(src)) && out.indexOf(src) < 0) {
      out.push(src);
    }
  }
  return Response.success(out);
}
