load('config.js');
load('lib_common.js');

function execute(url) {
  var id = stcvStoryId(url);
  if (!id) return Response.error("Không xác định được ID truyện: " + url);
  var out = [];
  var page = 1;
  var totalPages = 1;
  while (page <= totalPages && page <= 100) {
    var j = stcvApi("/api/chapters/" + id + "?page=" + page + "&limit=100");
    var data = (j && j.data) || {};
    var items = data.items || [];
    for (var i = 0; i < items.length; i++) {
      var ch = items[i];
      if (!ch || !ch.chapter_number) continue;
      var lockPrefix = (ch.is_vip || ch.is_paid) ? "🔒 " : "";
      out.push({
        name: lockPrefix + (ch.title || ("Chương " + ch.chapter_number)),
        url: BASE_URL + "/read/" + id + "/" + ch.chapter_number,
        pay: !!(ch.is_vip || ch.is_paid),
        host: BASE_URL
      });
    }
    var meta = data.metadata || {};
    totalPages = meta.total_pages || 1;
    if (!items.length) break;
    page += 1;
  }
  return Response.success(out);
}
