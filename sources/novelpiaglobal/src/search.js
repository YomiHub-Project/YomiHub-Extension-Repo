load('config.js');
load('lib_common.js');

function execute(key, page, filters) {
  var isUrl = /^https?:\/\//i.test(String(key || '').trim());
  if (!isUrl && String(key || '').trim()) {
    var p = C.page(page), size = 20;
    var j = C.json(API_URL + '/v1/novel/search?search_val=' + C.enc(String(key).trim()) +
      '&search_type=novel_name&flag_adult=0&rows=' + size + '&page=' + p);
    if (!j || j.code !== '0000' || !j.result || !Array.isArray(j.result.list) ||
        typeof j.result.total_cnt !== 'number' || !isFinite(j.result.total_cnt) ||
        j.result.total_cnt < 0 || Math.floor(j.result.total_cnt) !== j.result.total_cnt) {
      return Response.error((j && j.errmsg) || 'Dữ liệu tìm kiếm không hợp lệ');
    }
    var results = [];
    for (var n = 0; n < j.result.list.length; n++) {
      var novel = j.result.list[n] && j.result.list[n].novel;
      if (!novel || !/^\d+$/.test(String(novel.novel_no)) ||
          typeof novel.novel_name !== 'string' || !novel.novel_name ||
          (novel.novel_img != null && typeof novel.novel_img !== 'string')) {
        return Response.error('Dữ liệu truyện tìm kiếm không hợp lệ');
      }
      var image = novel.novel_img || '';
      if (image.indexOf('//') === 0) image = 'https:' + image;
      results.push({
        name: novel.novel_name,
        link: BASE_URL + '/novel/' + novel.novel_no,
        cover: image,
        host: BASE_URL
      });
    }
    return Response.success(results, C.next(p * size < j.result.total_cnt, p));
  }
  var targetUrl = isUrl ? String(key).trim() : (BASE_URL + '/ranking');
  var res = fetch(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': BASE_URL + '/'
    }
  });
  if (!res.ok) return Response.error('HTTP ' + res.status);
  var doc = Html.parse(res.text(), targetUrl);
  var items = doc.select(isUrl ? 'div.nv-list-item, div.nv-cover' : 'div.nv-cover');
  var q = isUrl ? '' : String(key || '').toLowerCase().trim();
  var out = [], seen = {};
  for (var i = 0; i < items.size(); i++) {
    var el = items.get(i);
    var a = el.select("a[href*='/novel/']").first() || el.select('a').first();
    var img = el.select('img').first();
    var title = (el.select('h3, h4, .title, .nv-title').first() ? el.select('h3, h4, .title, .nv-title').first().text().trim() : '') || (img ? img.attr('alt') : '') || (a ? a.text().trim() : '');
    var href = a ? a.attr('href') : '';
    var cover = img ? (img.attr('data-src') || img.attr('src')) : '';
    if (!title || !href) continue;
    if (!q || title.toLowerCase().indexOf(q) >= 0) {
      if (href.indexOf('http') !== 0) href = BASE_URL + (href.indexOf('/') === 0 ? '' : '/') + href;
      if (seen[href]) continue;
      seen[href] = 1;
      if (cover && cover.indexOf('//') === 0) cover = 'https:' + cover;
      out.push({ name: title, link: href, cover: cover || '' });
    }
  }
  return Response.success(out);
}
