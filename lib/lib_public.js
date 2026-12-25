// Plays a film in the app's own player when its site only offers an embedded or encrypted player: looks the same film and
// episode up in public film directories whose JSON lists plain .m3u8 links. Load after lib_common.js. ES5.
//   var s = PUB.servers(['Tên phim', 'Original name'], 'Tập 12', { year: 2024 });  // [{ title, data }], [] when not found
var PUB = {
  MISSING: 'Trang này chỉ phát bằng trình phát nhúng, và chưa thư mục phim công khai nào có đúng tập này để phát trong ứng dụng.',
  dirs: [
    { title: 'KKPhim', search: 'https://phimapi.com/v1/api/tim-kiem?limit=20&keyword=', film: 'https://phimapi.com/phim/' },
    { title: 'OPhim', search: 'https://ophim1.com/v1/api/tim-kiem?limit=20&keyword=', film: 'https://ophim1.com/phim/' },
    { title: 'AnimeAPI', search: 'https://anime-api.clubc.org/api/v1/search?page=1&q=', film: 'https://anime-api.clubc.org/api/v1/movie/' }
  ],
  // "Naruto (Phần 2) Vietsub HD" and "Naruto Season 2" -> "naruto s2"
  norm: function (s) {
    s = String(s || '').toLowerCase().replace(/&amp;/g, '&').replace(/&#0?39;|’/g, "'");
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    s = s.replace(/^\s*(?:xem phim|phim)\s+/, '').replace(/\b(\d+)(?:st|nd|rd|th) season\b/g, ' season $1');
    s = s.replace(/\b(?:season|phan|mua|part)\s*0*(\d+)\b/g, ' s$1 ').replace(/\bs0*(\d+)\b/g, ' s$1 ');
    s = s.replace(/\b(?:vietsub|thuyet minh|long tieng|full hd|hd|fhd|4k|tron bo)\b/g, ' ');
    // keeps Chinese, Japanese and Korean names
    return s.replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g, ' ').replace(/\bs1\b/g, ' ').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  },
  // every name of the film: "Đảo Hải Tặc - One Piece" is also known by each half
  keys: function (names) {
    var out = {}, order = [];
    (names || []).forEach(function (n) {
      [n].concat(String(n || '').split(/\s+[-–|\/]\s+|\s*[;,]\s*(?=[A-ZÀ-Ỹ])/)).forEach(function (x) {
        var k = PUB.norm(x);
        if (k.length > 2 && !/^(?:s?\d+|tap \d+|ova|ona|special|movie)$/.test(k) && !out[k]) { out[k] = String(x).replace(/\s+/g, ' ').trim(); order.push(k); }
      });
    });
    return { map: out, order: order };
  },
  // names shown on a film page
  names: function (doc) {
    var out = [], els = doc.select('h1, h2.subtitle, .SubTitle, .org_title, .original-title, .origin-name, .movie-org-title');
    for (var i = 0; i < els.size() && i < 6; i++) out.push(els.get(i).text());
    var og = doc.select('meta[property=og:title]').first();
    if (og) out.push(String(og.attr('content') || '').replace(/\s+[|–-]\s+[^|–-]*$/, ''));
    return out.filter(function (x) { return x; });
  },
  pageYear: function (doc) {
    var a = doc.select('a[href*="/nam-phat-hanh/"], a[href*="/nam/"], a[href*="/release/"]').first();
    return PUB.year(a ? (/(?:19|20)\d\d/.exec(a.text()) || [])[0] : 0);
  },
  year: function (y) { y = parseInt(y, 10); return y > 1900 && y < 2100 ? y : 0; },
  // episode number, 0 for a film in one part, -1 when unknown
  ep: function (s) {
    s = String(s || '').toLowerCase();
    var m = /(?:tập|tap|episode|ep)[\s._-]*0*(\d+(?:\.\d+)?)/.exec(s);
    if (m) return parseFloat(m[1]);
    if (/full|trọn bộ|xem phim|movie/.test(s)) return 0;
    m = /^\D*0*(\d+(?:\.\d+)?)\D*$/.exec(s);
    return m ? parseFloat(m[1]) : -1;
  },
  json: function (url) {
    var r = fetch(url, { headers: { 'Accept': 'application/json' } });
    return r && r.ok ? JSON.parse(r.text()) : {};
  },
  list: function (dir, q) {
    var d = PUB.json(dir.search + encodeURIComponent(q)).data || {};
    return d.items || (d.movies && d.movies.data) || [];
  },
  same: function (want, year, m) {
    var a = PUB.norm(m.name), b = PUB.norm(m.origin_name), y = PUB.year(m.year);
    if (!want[a] && !want[b]) return false;
    return !(year && y && Math.abs(year - y) > 1);
  },
  // one entry per server that has the episode
  episodes: function (dir, slug, no) {
    var j = PUB.json(dir.film + slug), out = [];
    var film = j.movie || (j.data && (j.data.movie || j.data.item)) || {};
    var groups = j.episodes || film.episodes || [];
    if (groups.length && !groups[0].server_data) { // flat list: { name, server, link }
      var by = {}, flat = [];
      groups.forEach(function (e) {
        var s = String(e.server || 'Server');
        if (!by[s]) { by[s] = { server_name: s, server_data: [] }; flat.push(by[s]); }
        by[s].server_data.push({ name: e.name, link_m3u8: e.link });
      });
      groups = flat;
    }
    groups.forEach(function (g) {
      var eps = (g.server_data || []).filter(function (e) { return /^https?:\/\/[^?#]+\.m3u8/i.test(e.link_m3u8 || ''); });
      for (var i = 0; i < eps.length; i++) {
        var n = PUB.ep(eps[i].name);
        // a film in one part: "Full", "Tập 1" or no number at all
        if (n === no || (eps.length === 1 && no >= 0 && no <= 1 && n <= 1)) {
          out.push({ title: dir.title + ' ' + String(g.server_name || '').replace(/^#/, ''), data: eps[i].link_m3u8 });
          return;
        }
      }
    });
    return out;
  },
  servers: function (names, episode, opt) {
    var k = PUB.keys(names), no = typeof episode === 'number' ? episode : PUB.ep(episode), year = PUB.year(opt && opt.year), out = [];
    for (var d = 0; d < PUB.dirs.length && out.length < 3; d++) {
      var found = false;
      for (var i = 0; i < k.order.length && i < 4 && !found; i++) {
        try {
          var list = PUB.list(PUB.dirs[d], k.map[k.order[i]]);
          for (var n = 0; n < list.length && !found; n++) {
            if (!PUB.same(k.map, year, list[n])) continue;
            var got = PUB.episodes(PUB.dirs[d], list[n].slug, no);
            if (got.length) { out = out.concat(got); found = true; }
          }
        } catch (e) {} // a directory that is down must not stop the next one
      }
    }
    return out;
  }
};
