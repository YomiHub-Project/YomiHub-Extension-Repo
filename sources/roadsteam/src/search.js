load('config.js');
load('lib_common.js');
load('lib_madara.js');
function execute(key, page, filters) {
  if (C.isUrl(key)) return M.search(key, page, filters);
  var n = C.page(page);
  var url = BASE_URL + '/' + (n > 1 ? 'page/' + n + '/' : '') + '?s=' + C.enc(key || '') + '&post_type=wp-manga';
  if (filters && typeof filters === 'object') {
    var orderMap = { latest: 'latest', popular: 'trending', views: 'views', rating: 'rating', az: 'alphabet' };
    if (filters.sort && orderMap[filters.sort]) url += '&m_orderby=' + orderMap[filters.sort];
    if (filters.status === 'ongoing') url += '&status[]=on-going';
    else if (filters.status === 'completed') url += '&status[]=end';
    else if (filters.status === 'hiatus') url += '&status[]=on-hold';
    if (filters.year && /^\d{4}$/.test(filters.year)) url += '&release=' + filters.year;
    if (filters.genres && filters.genres.length) {
      for (var gi = 0; gi < filters.genres.length; gi++) {
        var g = String(filters.genres[gi] || '').trim().toLowerCase().replace(/\s+/g, '-');
        if (g && !/^https?:/i.test(g) && g.charAt(0) !== '/') url += '&genre[]=' + C.enc(g);
      }
    }
  }
  var doc = C.html(url);
  var els = doc.select('.search-wrap .c-tabs-item__content, .main-col .c-tabs-item__content, .c-page__content .page-item-detail');
  var out = [], seen = {};
  for (var i = 0; i < els.size(); i++) {
    var c = M.card(els.get(i));
    if (c && c.link && !seen[c.link]) { seen[c.link] = 1; out.push(c); }
  }
  return Response.success(out, C.next(M.hasNext(doc, n) && out.length > 0, page));
}
