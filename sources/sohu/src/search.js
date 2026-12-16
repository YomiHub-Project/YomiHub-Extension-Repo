load('config.js');
load('lib_common.js');
load('lib_generic.js');

function querySohu(kw, pageNum) {
  var body = JSON.stringify({
    pvId: '1700000000000_0000001',
    pageId: '0000000000000001',
    mainContent: { productId: '1163', productType: '13', secureScore: '100', categoryId: '47' },
    resourceList: [{
      tplCompKey: 'search_result',
      content: {
        productId: '21002',
        productType: '107',
        page: String(pageNum),
        size: '20',
        requestId: '0000000000000001',
        spm: 'smwp.search.0.0'
      },
      context: { keyword: kw, terminalType: 'wap', queryType: 'edit' }
    }]
  });
  var res = C.json('https://odin.sohu.com/odin/api/search/blockdata', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Referer': BASE_URL + '/search',
      'Origin': BASE_URL
    },
    body: body
  });
  var sr = res && res.data && res.data.search_result;
  var list = (sr && Array.isArray(sr.list)) ? sr.list : [];
  var total = Number(sr && sr.meta && sr.meta.total ? sr.meta.total : 0);
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var row = list[i];
    var ext = (row && row.innerExt && (row.innerExt.ext || row.innerExt)) || row;
    var title = ext && ext.title ? String(ext.title).replace(/<[^>]+>/g, '').trim() : '';
    var topicUrl = (row && row.innerExt && row.innerExt.topicUrl) || (ext && ext.topicUrl) || (ext && ext.url) || '';
    if (!title || !topicUrl) continue;
    var cov = ext.cover ? C.fix(ext.cover) : '';
    var desc = String(ext.description || ext.mpAccountName || '').trim();
    out.push({
      name: title,
      link: C.fix(topicUrl),
      cover: cov,
      description: desc,
      host: BASE_URL
    });
  }
  return { out: out, total: total };
}

function execute(key, page) {
  if (C.isUrl(key)) return X.search(key, page);
  var p = C.page(page);
  var q = String(key || '').trim();
  if (!q) return Response.success([], '');
  var res = querySohu(q, p);
  if (!res.out.length && p === 1) {
    var parts = q.split(/[：:，,。！？\-\s]+/);
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i].trim();
      if (seg.length >= 2 && seg !== q) {
        res = querySohu(seg, 1);
        if (res.out.length) break;
      }
    }
    if (!res.out.length && /[\u4e00-\u9fff]{4,}/.test(q)) {
      res = querySohu(q.slice(0, 3), 1);
    }
  }
  var hasMore = res.total > p * 20 && res.out.length > 0;
  return Response.success(res.out, C.next(hasMore, p));
}
