load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var slug = MEDOC.slugFromUrl(url);
  if (!slug) return Response.error('URL truyện Mê Đọc Truyện không hợp lệ');
  var res = MEDOC.api('/api/stories/by-slug/' + encodeURIComponent(slug));
  var story = res && res.data;
  if (!story || !story.title_translated) {
    return Response.error('Không tìm thấy thông tin truyện');
  }
  var genres = [];
  var gNames = [];
  if (Array.isArray(story.genres)) {
    for (var i = 0; i < story.genres.length; i++) {
      var g = story.genres[i];
      if (!g || !g.name || !g.slug) continue;
      gNames.push(g.name);
      genres.push({
        title: String(g.name).trim(),
        input: BASE_URL + '/browse?genre=' + encodeURIComponent(g.slug),
        script: 'search.js'
      });
    }
  }
  var author = String(story.author_translated || story.author_original || '').trim();
  var ongoing = !story.completed_at;
  var details = [];
  if (author) details.push('Tác giả: ' + author);
  if (gNames.length) details.push('Thể loại: ' + gNames.join(', '));
  if (story.latest_chapter_number) details.push('Số chương: ' + story.latest_chapter_number);
  details.push('Tình trạng: ' + (ongoing ? 'Đang ra' : 'Hoàn thành'));
  var desc = MEDOC.textToHtml(story.description || '');
  return Response.success({
    name: String(story.title_translated).trim(),
    cover: story.cover_url || '',
    author: author,
    description: desc,
    detail: details.join('<br>'),
    ongoing: ongoing,
    genres: genres,
    host: BASE_URL
  });
}
