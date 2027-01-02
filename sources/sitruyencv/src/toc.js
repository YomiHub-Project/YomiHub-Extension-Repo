load('config.js');
load('lib_common.js');

function execute(url) {
  var storyId = stcvStoryId(url);
  if (!storyId) return Response.error("Không xác định được ID truyện: " + url);

  var versionId = "";
  try {
    versionId = stcvResolveVersionId(storyId);
  } catch (e) {
    return Response.error("Không lấy được bản dịch của truyện #" + storyId + ": " + String((e && e.message) || e));
  }
  if (!versionId) {
    return Response.error("Truyện #" + storyId + " chưa có bản dịch hoặc đã bị gỡ.");
  }

  var out = [];
  var seen = {};
  var page = 1;
  var totalPages = 1;
  var lastErr = "";

  while (page <= totalPages && page <= 100) {
    var j = null;
    var ok = false;
    for (var attempt = 0; attempt < 3; attempt++) {
      try {
        j = stcvApi("/api/chapters/" + versionId + "?page=" + page + "&limit=100&story_id=" + storyId + "&sort_order=asc");
        ok = true;
        break;
      } catch (err) {
        lastErr = String((err && err.message) || err);
        if (attempt < 2) sleep(600 * (attempt + 1));
      }
    }
    if (!ok) {
      if (page === 1 || !out.length) {
        return Response.error("Không tải được mục lục (trang " + page + "): " + lastErr);
      }
      return Response.error("Lỗi tải mục lục ở trang " + page + "/" + totalPages + " (đã tải " + out.length + " chương): " + lastErr);
    }

    var data = (j && j.data) || {};
    var items = data.items || [];
    var added = 0;
    for (var i = 0; i < items.length; i++) {
      var ch = items[i];
      if (!ch || !ch.chapter_number) continue;
      var num = String(ch.chapter_number);
      if (seen[num]) continue;
      seen[num] = 1;
      added += 1;
      var lockPrefix = (ch.is_vip || ch.is_paid) ? "🔒 " : "";
      out.push({
        name: lockPrefix + (ch.title || ("Chương " + num)),
        url: BASE_URL + "/read/" + versionId + "/" + num + "?story_id=" + storyId,
        pay: !!(ch.is_vip || ch.is_paid),
        host: BASE_URL
      });
    }

    var meta = data.metadata || {};
    if (meta.total_pages && meta.total_pages > totalPages) totalPages = meta.total_pages;
    if (!items.length || !added) break;
    page += 1;
  }

  if (!out.length) return Response.error("Truyện #" + storyId + " hiện không có chương nào.");
  return Response.success(out);
}
