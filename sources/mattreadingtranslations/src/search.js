load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var result = X.search(key, page);
  var query = String(key || '').trim().toLowerCase();
  if (query && !C.isUrl(key) && result && Array.isArray(result.data)) {
    result.data = result.data.filter(function (item) {
      return String(item.name || '').toLowerCase().indexOf(query) !== -1;
    });
  }
  return result;
}
