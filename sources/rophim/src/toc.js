load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.4: mỗi nhóm máy chủ (rp-ep-panel) lặp lại đủ danh sách tập; chỉ giữ một link cho mỗi số tập, ưu tiên nhóm đầu
// vì nhóm sau (NguonC) chỉ có trình phát nhúng. Các máy chủ khác nằm trong trang xem (chap.js).
function rnToc(slug) {
  var eps = rnEpisodes(rnWatch(slug)), out = [], seen = {};
  for (var i = 0; i < eps.length; i++) {
    if (seen[eps[i].slug]) continue;
    seen[eps[i].slug] = 1;
    out.push({ name: eps[i].name, url: BASE_URL + '/xem-phim/' + slug + '?ep=' + encodeURIComponent(eps[i].slug), host: BASE_URL });
  }
  return out.length ? Response.success(out) : Response.error('Phim này chưa có tập nào để phát');
}
function execute(url) {
  if (RP_NET && rnSlug(url)) return rnToc(rnSlug(url));
  var btns = rpButtons(rpMovie(url));
  if (btns.length) return Response.success(btns);
  var res = X.toc(rpMovie(url));
  try {
    var seen = {};
    res.data = res.data.filter(function (e) {
      var no = rpEpNo(e.name) || rpEpNo(String(e.url).replace(/[?#].*$/, ''));
      if (!no) return true;
      if (seen[no]) return false;
      return (seen[no] = true);
    });
  } catch (e) { }
  return res;
}
