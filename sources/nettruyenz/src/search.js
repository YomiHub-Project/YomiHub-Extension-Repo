load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page, filters) {
  if (!C.isUrl(key) && filters && (filters.status === 'ongoing' || filters.status === 'completed')) {
    return X.listPage(G.search + '&status=' + (filters.status === 'completed' ? '2' : '1'), page, key);
  }
  return X.search(key, page);
}
