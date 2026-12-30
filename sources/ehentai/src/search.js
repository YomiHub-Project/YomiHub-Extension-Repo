load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page, filters) {
  if (C.isUrl(key)) return X.urlList(C.fix(key), page);
  var q = String(key || '').trim();
  if (!q && filters && filters.genres && filters.genres.length) {
    return X.urlList(C.fix(String(filters.genres[0])), page);
  }
  return X.urlList(BASE_URL + '/?f_cats=0&f_search=' + C.enc(q), page);
}
