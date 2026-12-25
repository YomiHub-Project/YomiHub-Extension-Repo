load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(key, page) {
  var p = C.page(page);
  if (C.isUrl(key)) {
    var genre = MEDOC.genreFromUrl(key);
    if (genre) {
      return MEDOC.mapStoryList(
        MEDOC.api('/api/stories?genre=' + C.enc(genre) + '&page=' + p + '&page_size=20'),
        p
      );
    }
    return Response.error('URL tìm kiếm/lọc không được hỗ trợ');
  }
  var result = C.json(BASE_URL + '/api/stories?q=' + C.enc(key) + '&page=' + p + '&page_size=20');
  if (!result || !Array.isArray(result.data) || !result.pagination ||
      typeof result.pagination.total_pages !== 'number' ||
      !isFinite(result.pagination.total_pages) || result.pagination.total_pages < 0 ||
      Math.floor(result.pagination.total_pages) !== result.pagination.total_pages) {
    return Response.error('Dữ liệu tìm kiếm không hợp lệ');
  }
  var items = [];
  for (var i = 0; i < result.data.length; i++) {
    var story = result.data[i];
    if (!story || typeof story.slug !== 'string' || !story.slug ||
        typeof story.title_translated !== 'string' || !story.title_translated) {
      return Response.error('Dữ liệu truyện tìm kiếm không hợp lệ');
    }
    items.push({
      name: story.title_translated,
      link: BASE_URL + '/' + encodeURIComponent(story.slug),
      cover: story.cover_url || '',
      description: story.author_translated || '',
      host: BASE_URL
    });
  }
  return Response.success(items, C.next(p < result.pagination.total_pages, p));
}
