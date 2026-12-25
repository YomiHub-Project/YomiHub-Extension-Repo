load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var slug = MEDOC.slugFromUrl(url);
  if (!slug) return Response.error('URL truyện Mê Đọc Truyện không hợp lệ');
  var sRes = MEDOC.api('/api/stories/by-slug/' + encodeURIComponent(slug));
  var story = sRes && sRes.data;
  if (!story || !story.id) return Response.error('Không tìm thấy mã truyện');

  var out = [];
  var seen = {};
  var maxPages = 60;
  for (var p = 1; p <= maxPages; p++) {
    var cRes = MEDOC.api('/api/stories/' + encodeURIComponent(story.id) + '/chapters?page=' + p + '&page_size=100');
    if (!cRes || !Array.isArray(cRes.data)) break;
    for (var i = 0; i < cRes.data.length; i++) {
      var ch = cRes.data[i];
      if (!ch || ch.id == null) continue;
      if (seen[ch.id]) continue;
      seen[ch.id] = 1;
      var num = ch.chapter_number != null ? ch.chapter_number : (out.length + 1);
      var title = ch.title ? String(ch.title).trim() : '';
      var locked = Boolean(ch.is_vip && ch.is_free === false);
      var name = 'Chương ' + num + (title ? ': ' + title : '') + (locked ? ' 🔒' : '');
      out.push({
        name: name,
        url: BASE_URL + '/' + encodeURIComponent(slug) + '/chuong-' + num + '?sid=' + encodeURIComponent(story.id) + '&cid=' + encodeURIComponent(ch.id),
        host: BASE_URL,
        pay: locked
      });
    }
    var tp = cRes.pagination && cRes.pagination.total_pages;
    if (!tp || p >= tp || cRes.data.length === 0) break;
  }
  if (!out.length) return Response.error('Không tìm thấy chương nào');
  return Response.success(out);
}
