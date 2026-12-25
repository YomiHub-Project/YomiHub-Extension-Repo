load('config.js');
load('lib_common.js');
load('lib_generic.js');

var OPEN_WEB = 'AVSub: tập này chỉ phát được trên trang. Mở bằng WebView để xem.';
function epNo(s) { var m = /(\d+)/.exec(String(s || '')); return m ? parseInt(m[1], 10) : -1; }
// Trang phát: tập của trang → /ajax/player. Chỉ dùng khi trả thẳng tệp .m3u8/.mp4; trang nhúng thì không can thiệp.
function direct(hash, id) {
  try {
    var r = fetch(BASE_URL + '/ajax/player', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', 'Referer': BASE_URL + '/' }, body: 'link=' + encodeURIComponent(hash) + '&id=' + encodeURIComponent(id) });
    var d = JSON.parse(r.text()), l = d.link;
    if (Array.isArray(l)) l = l[0] && l[0].file;
    return /^https?:\/\/[^?#]+\.(m3u8|mp4)([?#]|$)/i.test(l || '') ? l : '';
  } catch (e) { return ''; }
}
// Tên khác của đúng phim đó trên AniList (công khai). Chỉ nhận khi có đúng một phim mang tên trùng khoá; nhập nhằng thì bỏ.
function aliases(keys, names) {
  var out = { names: [], year: 0 };
  for (var n = 0; n < names.length && !out.names.length; n++) {
    try {
      var r = fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' }, body: JSON.stringify({ query: 'query($s:String){Page(perPage:8){media(search:$s,type:ANIME){title{english romaji native} synonyms startDate{year}}}}', variables: { s: names[n] } }) });
      var hit = JSON.parse(r.text()).data.Page.media.map(function (m) { return { year: (m.startDate || {}).year || 0, names: [m.title.english, m.title.romaji, m.title.native].concat(m.synonyms || []).filter(function (x) { return x; }) }; })
        .filter(function (m) { return m.names.some(function (x) { return keys[nameKey(x)]; }); });
      if (hit.length === 1) out = hit[0];
    } catch (e) {}
  }
  return out;
}
function searchName(s) { return String(s).replace(/\(.*?\)/g, ' ').replace(/\b\d+(?:st|nd|rd|th)\s+season\b/i, ' ').replace(/(^|\s)(?:season|part|cour|phần|mùa)\s*\d+/ig, ' ').replace(/\s+[2-9]$/, '').replace(/\s+/g, ' ').trim(); }
// Cùng phim trên JSON công khai: tên phải trùng khoá (tên + mùa + phần), năm lệch không quá 1, hai bên cùng bắt đầu từ một số tập.
// Thà không có luồng còn hơn mở nhầm phim, nhầm tập.
function publicLinks(names, no, first, count, halves) {
  var keys = {}, half = {}, asked = {}, dead = {};
  halves.forEach(function (n) { var k = nameKey(n); if (k) half[k] = 1; });
  // "One Piece - Đảo Hải Tặc": chỉ nhận khi HAI nửa là tên và tên gốc của cùng một phim ("Naruto - Shippuden" không thành "Naruto").
  function same(m) {
    var a = nameKey(m.name), b = nameKey(m.origin_name);
    return keys[a] || keys[b] || (a && b && a !== b && half[a] && half[b]);
  }
  function pass(list, year) {
    for (var a = 0; a < list.length && a < 8; a++) {
      var q = searchName(list[a]), found = [];
      if (q.length < 3 || asked[q.toLowerCase()]) continue;
      asked[q.toLowerCase()] = 1;
      try { found = apiSearch(q, 1).list; } catch (e) {}
      for (var i = 0; i < found.length; i++) {
        var m = found[i];
        if (dead[m.slug] || !same(m)) continue;
        if (year && m.publish_year && Math.abs(year - m.publish_year) > 1) continue;
        dead[m.slug] = 1;
        var mv = {};
        try { mv = apiData('movie/' + m.slug).movie || {}; } catch (e) { continue; }
        var eps = (mv.episodes || []).filter(function (x) { return x && x.link; }), out = [], seen = {}, low = -1;
        eps.forEach(function (x) { var v = epNo(x.name); if (v >= 0 && (low < 0 || v < low)) low = v; });
        for (var k = 0; k < eps.length; k++) {
          var sv = String(eps[k].server || 'Server'), full = /full/i.test(eps[k].name);
          if (seen[sv]) continue;
          if (full ? count > 1 : epNo(eps[k].name) !== no || low !== first) continue;
          seen[sv] = 1;
          out.push({ title: sv, data: eps[k].link });
        }
        if (out.length) return out;
      }
    }
    return [];
  }
  function add(list) { list.forEach(function (n) { var k = nameKey(n); if (k) keys[k] = 1; }); }
  names = names.filter(function (n) { return n; });
  add(names);
  var out = pass(names.concat(halves), 0);
  if (out.length) return out;
  var al = aliases(keys, names);
  add(al.names);
  return pass(al.names, al.year);
}
function execute(url) {
  if (!isSite(url)) return X.servers(url);
  var path = pathOf(url), doc = siteDoc(path), els = doc.select('a[data-hash]'), cur = null;
  for (var i = 0; i < els.size() && !cur; i++) if (pathOf(els.get(i).attr('href')) === path) cur = els.get(i);
  if (!cur) return Response.error(OPEN_WEB);
  var film = (/-a(\d+)\//.exec(path) || [])[1], l = direct(cur.attr('data-hash'), film);
  if (l) return Response.success([{ title: 'AnimeVietsub', data: l }]);
  var info = siteDoc(path.replace(/\/[^\/]*$/, '/')), h = info.select('h1.Title').first() || info.select('h1').first(), s = info.select('.SubTitle').first();
  var first = -1, nums = {}, count = 0, title = String(h ? h.text() : '').trim(), sub = String(s ? s.text() : '').trim();
  for (i = 0; i < els.size(); i++) { var v = epNo(els.get(i).text()); if (v < 0 || nums[v]) continue; nums[v] = 1; count++; if (first < 0 || v < first) first = v; }
  var out = publicLinks([title, sub].concat(sub.split(/\s*[,|]\s+/)), epNo(cur.text()), first, count, title.split(/\s+[-–|]\s+/));
  return out.length ? Response.success(out) : Response.error(OPEN_WEB);
}
