load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page, filters) {
  var n = C.page(page);
  var pagedFetch = function (rawUrl) {
    var base = C.fix(rawUrl).replace(/([?&])offset=\d+/g, '$1').replace(/([?&])limit=\d+/g, '$1').replace(/[?&]+$/, '').replace(/\?&/, '?').replace(/&&+/g, '&');
    var url = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'limit=32&offset=' + ((n - 1) * 32);
    var doc = C.html(url, G.req);
    var items = X.items(doc, 's_');
    var hasMore = doc.select('button[hx-get*="offset="], a[hx-get*="offset="]').size() > 0 && items.length > 0;
    return Response.success(items, C.next(hasMore, n));
  };
  if (C.isUrl(key)) {
    if (String(key).indexOf('/search/data?') >= 0) return pagedFetch(key);
    return X.search(key, page);
  }
  var q = String(key || '').trim();
  if (!q && filters && (filters.genres || filters.status || filters.sort)) {
    var u = BASE_URL + "/search/data?text=&order=Descending&official=Any&anime=Any&adult=Any&display_mode=Full+Display";
    if (filters.genres && filters.genres.length) {
      var g = String(filters.genres[0]);
      if (C.isUrl(g)) return pagedFetch(g);
      u += "&included_tag=" + encodeURIComponent(g);
    }
    if (filters.status === 'ongoing') u += "&included_status=Ongoing";
    else if (filters.status === 'completed') u += "&included_status=Complete";
    u += "&sort=" + (filters.sort === 'views' || filters.sort === 'popular' ? 'Popularity' : 'Latest+Updates');
    return pagedFetch(u);
  }
  var norm = q.replace(/[~'\u2018\u2019\u02BC`\uFF5E\u223C\u02DC]/g, ' ').replace(/\s+/g, ' ').trim();
  var res = X.search(norm || q, page);
  if (res && res.code === 0 && res.data && res.data.length) return res;
  if (C.page(page) === 1) {
    var words = (norm || q).split(/\s+/);
    if (words.length > 3) {
      var r2 = X.search(words.slice(0, 3).join(' '), page);
      if (r2 && r2.code === 0 && r2.data && r2.data.length) return r2;
    }
  }
  return res;
}
