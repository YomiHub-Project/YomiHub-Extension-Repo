load('config.js');
load('lib_common.js');
// Bộ lọc gửi thẳng cho trang; trang không có mục tương ứng thì bỏ qua.
var COUNTRY = { vn: 'viet-nam', cn: 'trung-quoc', jp: 'nhat-ban', kr: 'han-quoc', us: 'au-my', other: 'other' };
var SORT = { views: 'views', popular: 'views', rating: 'score' };
function execute(key, page, filters) {
  var f = filters || {}, q = [], k = String(key || '').trim();
  if (k) q.push('q=' + encodeURIComponent(k));
  if (SORT[f.sort]) q.push('sort=' + SORT[f.sort]);
  if (COUNTRY[f.country]) q.push('country=' + COUNTRY[f.country]);
  if (/^\d{4}$/.test(f.year || '')) q.push('year=' + f.year);
  if (!q.length && !f.sort) return Response.success([]);
  return f4List(q.join('&') || 'sort=', page);
}
