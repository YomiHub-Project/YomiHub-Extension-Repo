load('config.js');
load('lib_common.js');
load('lib_generic.js');
var SORT = { latest: '-updated_at', popular: '-views', views: '-views', rating: '-rating', az: 'name' };
function execute(key, page, filters) {
  if (C.isUrl(key) || !filters) return X.search(key, page);
  var u = '/tim-kiem?filter%5Bname%5D={q}';
  if (filters.status === 'completed') u += '&filter%5Bstatus%5D=1';
  else if (filters.status === 'ongoing') u += '&filter%5Bstatus%5D=2';
  else if (filters.status) return Response.success([]); // trang chỉ có hai tình trạng
  if (/^(kr|jp|cn|vn)$/.test(filters.country || '')) u += '&filter%5Bcountry%5D=' + filters.country;
  if (filters.rating) u += '&filter%5Bmin_rating%5D=' + Math.ceil(filters.rating / 2); // the site rates out of 5
  if (SORT[filters.sort]) u += '&sort=' + SORT[filters.sort];
  return X.listPage(u + '[&page={p}]', page, key);
}
