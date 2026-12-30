load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  if (C.isUrl(key) && /\/list\/\d+_\d+\.html/i.test(key) && C.page(page) > 1) {
    key = String(key).replace(/_\d+(\.html)/i, '_' + C.page(page) + '$1');
    return X.search(key, 1);
  }
  if (!key || C.isUrl(key)) return X.search(key, page);
  var doc = C.html(X.url(G.search, page, key), G.req);
  var items = X.items(doc, 's_');
  if (!items.length) {
    var base = BASE_URL.replace(/\/+$/, '');
    var rawLoc = doc.location ? doc.location() : String(X.pick(doc, 'link[rel=canonical]@href || meta[property="og:url"]@content') || '');
    var normLoc = rawLoc.replace(/^http:\/\//i, 'https://');
    var normBase = base.replace(/^http:\/\//i, 'https://');
    var path = normLoc.indexOf(normBase + '/') === 0 ? normLoc.slice(normBase.length) : '';
    var name = X.pick(doc, G.d_title);
    if (/^\/books\/\d+\.html\/?$/.test(path) && name) {
      items.push({
        name: name,
        link: base + path,
        cover: C.fix(X.pick(doc, G.d_cover)),
        description: X.pick(doc, G.d_desc),
        host: BASE_URL
      });
    }
  }
  return Response.success(items, C.next(items.length >= (G.pageSize || 10), page));
}
