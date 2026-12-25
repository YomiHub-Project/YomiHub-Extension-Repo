load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute(key, page) {
  var k = String(key || '').trim();
  if (/^https?:\/\//i.test(k) && k.indexOf('/wp-json/wp/v2/manga') >= 0) {
    var p = C.page(page);
    var url = k + (k.indexOf('?') >= 0 ? '&' : '?') + 'page=' + p;
    var res = fetch(url);
    if (!res || !res.ok) return Response.error('HTTP ' + (res ? res.status : 0));
    var arr = res.json();
    if (!Array.isArray(arr) || !arr.length) return Response.success([], null);
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (!it || !it.link) continue;
      var cover = '';
      if (it._embedded && it._embedded['wp:featuredmedia'] && it._embedded['wp:featuredmedia'][0]) {
        cover = it._embedded['wp:featuredmedia'][0].source_url || '';
      }
      var title = (it.title && it.title.rendered) ? String(it.title.rendered).replace(/<[^>]+>/g, '').trim() : (it.slug || '');
      out.push({ name: title, link: it.link, cover: cover, description: '', host: BASE_URL });
    }
    return Response.success(out, out.length >= 20 ? String(p + 1) : null);
  }
  return X.search(key, page);
}
