load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var res = X.detail(url);
  if (res && res.code === 0 && res.data && (!res.data.genres || !res.data.genres.length)) {
    try {
      var r = C.get(url, G.req);
      var txt = (r && r.text() || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      var m = /Thể\s*loại\s*:?\s*([^:]{2,100}?)(?:\s*(?:Quốc\s*gia|Năm|Thời\s*lượng|Đạo\s*diễn|Diễn\s*viên|Trạng\s*thái|Chất\s*lượng|Ngôn\s*ngữ|Số\s*tập|Tình\s*trạng)\s*:?|\s*Xem\s+phim|$)/i.exec(txt);
      if (m && m[1]) {
        var gs = m[1].split(/[,;\/]+/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(function (s) { return s && s.length <= 40; });
        if (gs.length) res.data.genres = gs;
      }
    } catch (e) {}
  }
  return res;
}
