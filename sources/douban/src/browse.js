load('config.js');
load('lib_common.js');
load('lib_generic.js');
function searchDouban(q, page) {
  var p = C.page(page);
  var body = JSON.stringify({
    q: q,
    page: p,
    extensions: {
      persistedQuery: {
        version: 1,
        sha256Hash: 'sha256:92911ffc68782f44a56764094edc0068f283c29fb447277f8ed2911af6bbd0a0'
      }
    },
    variables: {
      includeRating: true,
      includeBookRating: true,
      includeUpdateTime: true,
      includeSaleInfo: true,
      includePurchase: true,
      includeLibraryCount: true,
      includeFandom: true,
      includeFanfictionTags: true
    }
  });
  var data = C.json(BASE_URL + '/j/search_v2', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Referer': BASE_URL + '/search?q=' + C.enc(q),
      'Origin': BASE_URL
    },
    body: body
  });
  var arr = (data && Array.isArray(data.list)) ? data.list : [];
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    var x = arr[i];
    if (!x || !x.title || !x.url) continue;
    var u = String(x.url);
    if (u.indexOf('/ebook/') < 0 && u.indexOf('/reader/essay/') < 0) continue;
    var authors = Array.isArray(x.author) ? x.author : (x.author ? [x.author] : []);
    var authorNames = [];
    for (var j = 0; j < authors.length; j++) {
      if (authors[j] && authors[j].name) authorNames.push(String(authors[j].name).trim());
    }
    var summary = String(x.abstract || '').replace(/\s+/g, ' ').trim();
    out.push({
      name: String(x.title).replace(/<[^>]+>/g, '').trim(),
      link: C.fix(u),
      cover: x.cover ? C.fix(x.cover) : '',
      description: [authorNames.join(', '), summary].filter(Boolean).join(' — '),
      host: BASE_URL
    });
  }
  var total = Number(data && data.total ? data.total : 0);
  var hasMore = total > p * 20 && arr.length > 0;
  return Response.success(out, C.next(hasMore, p));
}
function execute(input, page) {
  var key = String(input || '').trim();
  var target = (G.tabs && G.tabs[key]) ? G.tabs[key] : key;
  if (target && target.indexOf('q:') === 0) {
    return searchDouban(target.slice(2), page);
  }
  return X.browse(input, page);
}
