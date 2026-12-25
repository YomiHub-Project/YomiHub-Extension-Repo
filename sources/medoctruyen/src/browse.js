load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(input, page) {
  var p = C.page(page);
  var key = String((G.tabs && G.tabs[input]) || input || 'all').trim();
  var path = '/api/stories?page=' + p + '&page_size=20';
  if (key.indexOf('audience:') === 0) {
    path += '&audience=' + encodeURIComponent(key.slice('audience:'.length));
  } else if (key.indexOf('genre:') === 0) {
    path += '&genre=' + encodeURIComponent(key.slice('genre:'.length));
  } else if (C.isUrl(key)) {
    var g = MEDOC.genreFromUrl(key);
    if (g) path += '&genre=' + encodeURIComponent(g);
  }
  return MEDOC.mapStoryList(MEDOC.api(path), p);
}
