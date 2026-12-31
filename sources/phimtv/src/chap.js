load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
// 0.1.7: máy chủ của trang + kho phim công khai; xếp luồng trực tiếp (.m3u8/.mp4) đứng trước, URL đầy đủ, giữ "Server Gốc" ở cuối
function ptvDirect(u) { return /\.(?:m3u8|mp4)$/i.test(String(u || '').split(/[?#]/)[0]); }
function execute(url) {
  var r = X.servers(url), out = (r && r.code === 0 && r.data) || [];
  try {
    var m = /\/xem-phim\/([^\/?#]+)(?:\/([^\/?#]+))?/.exec(url), doc = C.html(url, G.req), h = doc.select('h1, h2'), names = [], all = [], i;
    for (i = 0; i < h.size() && i < 2; i++) names.push(h.get(i).text().replace(/\s+-\s+(?:Tập\s*\S+|Full)\s*$/i, '').trim());
    var els = doc.select('a[href*="/xem-phim/' + m[1] + '/"]');
    for (i = 0; i < els.size(); i++) all.push(els.get(i).attr('href').split('/').pop());
    var opt = { year: PUB.pageYear(doc) };
    if (/hoạt hình|anime/i.test(doc.select('meta[name=description]').first() ? doc.select('meta[name=description]').first().attr('content') : '')) opt.anime = true;
    PUB.add(out, names, m[2] || 'Full', all, opt);
  } catch (e) {}
  var direct = [], mid = [], last = [], seen = {};
  for (var j = 0; j < out.length; j++) {
    var s = out[j];
    if (!s || !s.data) continue;
    var u = C.fix(String(s.data).trim());
    if (!u || seen[u]) continue;
    seen[u] = 1;
    var item = { title: s.title || 'Server', data: u };
    // "Server Gốc" quay mãi trong trình phát của ứng dụng (thử trên Note 9), nên để cuối làm dự phòng
    if (/gốc/i.test(item.title)) last.push(item);
    else if (ptvDirect(u)) direct.push(item);
    else mid.push(item);
  }
  out = direct.concat(mid).concat(last);
  return out.length ? Response.success(out) : r;
}
