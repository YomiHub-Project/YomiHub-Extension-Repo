// Plays a film in the app's own player when its site only offers an embedded or encrypted player: looks the same film and
// episode up in public film directories whose JSON lists plain .m3u8 links. Load after lib_common.js. ES5.
//   var s = PUB.servers(['Tên phim', 'Original name'], 'Tập 12', { year: 2024 });  // [{ title, data }], [] when not found
var PUB = {
  down: '',
  hung: {},
  until: 0, // 0.1.6.2: no new look-up after this moment, set by a caller that already has something to play
  late: function () { return PUB.until > 0 && Date.now() > PUB.until; },
  MISSING: 'Trang này chỉ phát bằng trình phát nhúng, và chưa thư mục phim công khai nào có đúng tập này để phát trong ứng dụng.',
  // the last line of every chap.js that uses this file
  reply: function (out) {
    if (out.length) return Response.success(out);
    return Response.error(PUB.down ? 'KẾT NỐI: thư mục phim công khai ' + PUB.down + ' không trả lời (có thể nhà mạng đang chặn). Bật VPN, hoặc mở phim bằng nút WebView.' : PUB.MISSING);
  },
  // OPhim: 25/12/2026 ophim1.com trả 404 cho API, ophim17.cc/ophim.cc là tên miền bỏ hoang
  dirs: [
    { title: 'KKPhim', search: 'https://phimapi.com/v1/api/tim-kiem?limit=20&keyword=', film: 'https://phimapi.com/phim/', animation: 'hoathinh' },
    { title: 'AnimeAPI', search: 'https://anime-api.clubc.org/api/v1/search?page=1&q=', film: 'https://anime-api.clubc.org/api/v1/movie/' },
    // documented at vsmov.com/api-document: public, no token
    { title: 'VSMOV', search: 'https://vsmov.com/api/tim-kiem?limit=20&keyword=', film: 'https://vsmov.com/api/phim/', film_type: true }
  ],
  // "Naruto (Phần 2) Vietsub HD" and "Naruto Season 2" -> "naruto s2"
  norm: function (s) {
    s = String(s || '').toLowerCase().replace(/&amp;/g, '&').replace(/&#0?39;|’/g, "'");
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    s = s.replace(/^\s*(?:xem phim|phim)\s+/, '').replace(/\b(\d+)(?:st|nd|rd|th) season\b/g, ' season $1');
    s = s.replace(/\b(?:season|phan|mua)\s*0*(\d+)\b/g, ' s$1 ').replace(/\bs0*(\d+)\b/g, ' s$1 ');
    // "Season 1 Part 2" is not season 2; "Part 2" alone is
    s = s.replace(/\b(?:part|cour)\s*0*(\d+)\b/g, / s\d+ /.test(s) ? ' p$1 ' : ' s$1 ');
    s = s.replace(/\(?\bban hoat hinh 3d\)?/, ' 3d ');
    s = s.replace(/\b(?:vietsub|thuyet minh|long tieng|full hd|hd|fhd|4k|tron bo)\b/g, ' ');
    // keeps Chinese, Japanese and Korean names
    s = s.replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g, ' ').replace(/\b[sp]1\b/g, ' ').replace(/\s+/g, ' ').replace(/^ | $/g, '');
    // "Overlord 2", "Overlord II"
    return / s\d+/.test(s) ? s : s.replace(/ (ii|iii|iv|[2-9])$/, function (m, n) { return ' s' + ({ ii: 2, iii: 3, iv: 4 }[n] || n); });
  },
  // Vietnamese spelling, tone marks moved to the end of each word: "Hoả" = "Hỏa", but "Hoả Vượng" is not "Hoa Vương"
  spell: function (s) {
    s = String(s || '').toLowerCase().normalize('NFD').replace(/\(?ba\u0309n hoa\u0323t hi\u0300nh 3d\)?/g, ' ').replace(/(?:pha\u0302\u0300n|mu\u0300a)\s*\d+/g, ' ').replace(/\d+[a-z]*/g, ' ');
    if (!/[\u0300-\u036fđ]/.test(s)) return '';
    return s.split(/[^a-zđ\u0300-\u036f]+/).map(function (w) { return w.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '') + (w.match(/[\u0300\u0301\u0303\u0309\u0323]/g) || []).join(''); }).join(' ').replace(/\s+/g, ' ').trim();
  },
  base: function (k) { return k.replace(/ s\d+/, ''); },
  season: function (k) { var m = / s(\d+)/.exec(k); return m ? +m[1] : 1; },
  // what to type in a directory's search box: the name without season, part or brackets
  query: function (s) {
    return String(s).replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\b\d+(?:st|nd|rd|th)\s+season\b/i, ' ').replace(/(^|\s)(?:season|part|cour|phần|mùa)\s*\d+/ig, ' ').replace(/\s+(?:[2-9]|II|III|IV)$/, '').replace(/\s+/g, ' ').trim();
  },
  // names of the film, and the halves of "Đảo Hải Tặc - One Piece". A half counts only when BOTH are names of one film,
  // so "Naruto - Shippuden" never opens "Naruto".
  keys: function (names) {
    var out = { map: {}, half: {}, spell: {}, ask: [], season: 1 }, halves = [];
    function ok(k) { return k.length > 2 && !/^(?:s?\d+|tap \d+|ova|ona|special|movie)$/.test(k); }
    (names || []).forEach(function (n) {
      n = String(n || '').replace(/\s+/g, ' ').trim();
      var k = PUB.norm(n), h = n.split(/\s+[-–|\/]\s+/);
      if (!ok(k)) return;
      if (!out.map[k]) { out.map[k] = 1; out.ask.push(n); }
      PUB.learn(out, n, k);
      out.season = Math.max(out.season, PUB.season(k));
      if (h.length === 2) h.forEach(function (x) { var y = PUB.norm(x); if (ok(y) && !out.half[y]) { out.half[y] = 1; halves.push(x); } });
      n.split(/\s*[;,|]\s+/).forEach(function (x, i, all) { var y = PUB.norm(x); if (all.length > 1 && y.length > 7 && !out.map[y]) { out.map[y] = 1; halves.push(x); PUB.learn(out, x, y); } });
    });
    out.ask = out.ask.concat(halves);
    return out;
  },
  learn: function (k, name, key) {
    var b = PUB.base(key), sp = PUB.spell(name);
    k.map[b + '|'] = 1;
    if (sp) (k.spell[b] = k.spell[b] || []).push(sp);
  },
  // other names of exactly this title on AniList; none when two titles share the name
  aliases: function (k, year) {
    for (var i = 0; i < k.ask.length && i < 2; i++) {
      try {
        var r = fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' }, body: JSON.stringify({ query: 'query($s:String){Page(perPage:8){media(search:$s,type:ANIME){title{english romaji native} synonyms startDate{year}}}}', variables: { s: k.ask[i] } }) });
        var hit = JSON.parse(r.text()).data.Page.media.map(function (m) {
          return { year: (m.startDate || {}).year || 0, names: [m.title.english, m.title.romaji, m.title.native].concat(m.synonyms || []).filter(function (x) { return x; }) };
        }).filter(function (m) { return !(year && m.year && Math.abs(year - m.year) > 1) && m.names.some(function (x) { return k.map[PUB.norm(x)]; }); });
        if (hit.length === 1) return hit[0];
      } catch (e) {}
    }
    return { names: [], year: 0 };
  },
  // names shown on a film page
  names: function (doc) {
    var out = [], els = doc.select('h1, h2.subtitle, .SubTitle, .org_title, .original-title, .origin-name, .movie-org-title');
    for (var i = 0; i < els.size() && i < 6; i++) out.push(els.get(i).text());
    var og = doc.select('meta[property=og:title]').first();
    if (og && !out.length) out.push(String(og.attr('content') || '').replace(/\s+[|–-]\s+[^|–-]*$/, ''));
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
    if (m) return parseFloat(m[1]);
    return /thuy[eế]t[ -]*minh|vietsub|l[oồ]ng[ -]*ti[eế]ng/.test(s) ? 0 : -1;
  },
  // years mentioned in a description
  years: function (s) { return (String(s || '').match(/\b(?:19[2-9]\d|20[0-4]\d)\b/g) || []).map(Number); },
  // first number and number of episodes, from the episode names on a page
  span: function (names) {
    var first = 0, seen = {}, count = 0;
    names.forEach(function (x) { var v = PUB.ep(x); if (v <= 0 || seen[v]) return; seen[v] = 1; count++; if (!first || v < first) first = v; });
    return { first: first, count: count };
  },
  resting: function (host, now) {
    var off = 0;
    try { off = +localStorage.getItem('pub_off_' + host) || 0; } catch (e) {}
    return !!PUB.hung[host] || (off > now && off < now + 620000);
  },
  json: function (url) {
    var r = null;
    var t = Date.now(), host = /^https?:\/\/([^\/]+)/.exec(url)[1];
    // 0.1.6.2: a directory that hangs is asked once, not once more for every name of the film, and then rests for 10 minutes
    if (PUB.late()) return {};
    if (PUB.resting(host, t)) { PUB.down = host; return {}; }
    for (var i = 0; i < 2 && !(r && (r.ok || r.status === 404)); i++) {
      if (i && Date.now() - t > 8000) break;
      if (i) sleep(1500);
      try { r = fetch(url, { headers: { 'Accept': 'application/json' }, timeout: 9000 }); } catch (e) { r = null; }
    }
    if (r && r.ok) return JSON.parse(r.text());
    if (!r || r.status !== 404) {
      PUB.down = host;
      // no answer at all, twice: not asked again for the other names of this film
      if (!r || !(r.status > 0)) PUB.hung[host] = 1;
      if (Date.now() - t > 8000) { PUB.hung[host] = 1; try { localStorage.setItem('pub_off_' + host, String(Date.now() + 600000)); } catch (e) {} }
    }
    return {};
  },
  list: function (dir, q) {
    var j = PUB.json(dir.search + encodeURIComponent(q)), d = j.data || {};
    return j.items || d.items || (d.movies && d.movies.data) || [];
  },
  // 0 = another film, otherwise the season of the film the directory entry is about
  same: function (k, m, type) {
    // an animation site never opens the live-action film of the same name (KKPhim says which is which)
    if (type && m.type && m.type !== type) return 0;
    var a = PUB.norm(m.name), b = PUB.norm(m.origin_name), x = PUB.base(a), y = PUB.base(b);
    function hit(key, name) {
      if (!key || !k.map[key + '|']) return false;
      var sp = PUB.spell(name), known = k.spell[key];
      return !sp || !known || known.indexOf(sp) >= 0;
    }
    if (!hit(x, m.name) && !hit(y, m.origin_name) && !(a && b && a !== b && k.half[a] && k.half[b])) return 0;
    // "Đảo Hải Tặc" / "One Piece (Season 2)" is season 2 although the first name does not say so
    var sa = PUB.season(a), sb = PUB.season(b);
    // "Đấu La Đại Lục 2: Tuyệt Thế Đường Môn" / "Soul Land 2": the number is part of both names, not a season
    if (sa === 1 && (' ' + a + ' ').indexOf(' ' + sb + ' ') >= 0) sb = 1;
    if (sb === 1 && (' ' + b + ' ').indexOf(' ' + sa + ' ') >= 0) sa = 1;
    return Math.max(sa, sb);
  },
  // the entries that can only be this film
  pick: function (k, list, year, opt, type) {
    function y(h) { return PUB.year(h.m.year || h.m.publish_year); }
    function near(a, b) { return !a || !b || Math.abs(a - b) <= 1; }
    var hits = list.map(function (m) { return { m: m, s: PUB.same(k, m, type) }; }).filter(function (h) { return h.s; }), want = k.season;
    if (year && want === 1) {
      // the page says 2019 and no season: "Season 2 (2019)" is the one, not "Season 1 (2018)"
      var exact = hits.filter(function (h) { return y(h) === year; });
      if (exact.length && !exact.some(function (h) { return h.s === 1; })) {
        want = exact[0].s;
        if (exact.some(function (h) { return h.s !== want; })) return [];
      }
    }
    hits = hits.filter(function (h) {
      if (h.s !== want || !near(year, y(h))) return false;
      // years a page only mentions in its text can rule a film out, never choose one
      return !(opt.years && opt.years.length && y(h)) || opt.years.some(function (v) { return near(v, y(h)); });
    });
    // two films with this name and no year on the page: no way to tell which one
    if (!year && hits.some(function (h) { return !near(y(h), y(hits[0])); })) return [];
    return hits.map(function (h) { return h.m; });
  },
  playable: function (u) { return /^https?:\/\/[^?#]+\.m3u8/i.test(u || '') || /^https:\/\/\w+\.streamvsmov\.com\/video\/[\w-]+/.test(u || ''); },
  // what track.js returns for a link of servers(); null for any other link.
  // streamvsmov.com/video/<id>: open playlist at /stream/<id>/master.m3u8, MPEG-TS segments named .png -> http2 for the app's bridge
  track: function (u) {
    var b = /^https:\/\/www\.bilibili\.tv\/vi\/video\/(\d+)/.exec(u || '');
    if (b) return PUB.biliTrack(b[1]);
    var m = /^(https:\/\/\w+\.streamvsmov\.com)\/video\/([\w-]+)/.exec(u || '');
    if (!m) return null;
    return Response.success({ type: 'native', data: m[1] + '/stream/' + m[2] + '/master.m3u8', mimeType: 'application/x-mpegURL', http2: true, headers: { 'Referer': m[1] + '/', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' } });
  },
  // one entry per server that has the episode
  episodes: function (dir, slug, no, opt) {
    var j = PUB.json(dir.film + slug), out = [];
    var film = j.movie || (j.data && (j.data.movie || j.data.item)) || {};
    // VSMOV names the type and genre of a film only on the film itself
    if (opt.anime && dir.film_type && film.type !== 'hoathinh' && !(film.category || []).some(function (c) { return /hoat-hinh|anime/.test(c.slug); })) return out;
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
      var eps = (g.server_data || []).map(function (e) { return { name: e.name, link: [e.link_m3u8, e.link_embed].filter(function (u) { return PUB.playable(u); })[0] }; }).filter(function (e) { return e.link; });
      var low = -1, one = eps.length === 1 && !(opt.count > 1);
      eps.forEach(function (e) { var v = PUB.ep(e.name); if (v > 0 && (low < 0 || v < low)) low = v; });
      // both lists must start at the same number, or "Tập 1" of season 2 would open "Tập 1" of season 1
      if (opt.first > 0 && low > 0 && low !== opt.first) return;
      for (var i = 0; i < eps.length; i++) {
        var n = PUB.ep(eps[i].name);
        // a film in one part: "Full", "Tập 1" or no number at all
        if ((n === no && (n > 0 || !(opt.count > 1))) || (one && no >= 0 && no <= 1 && n <= 1)) {
          out.push({ title: dir.title + ' ' + String(g.server_name || '').replace(/^#/, '').replace(/\s+/g, ' '), data: eps[i].link });
          return;
        }
      }
    });
    return out;
  },
  BILI: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', 'Referer': 'https://www.bilibili.tv/', 'Origin': 'https://www.bilibili.tv' },
  // the first look-up of this host's address is slow and often fails, the second one answers; 412 = asked too often, so never repeated
  biliGet: function (path) {
    var r = null, i, t0 = Date.now();
    if (PUB.late()) return {};
    // 0.1.6.2: on a phone the address can stay unknown for several seconds, so no answer at all is asked up to 6 times; a 5xx answer still 3
    for (i = 0; i < (r && r.status > 0 ? 3 : 6) && !(r && r.status > 0 && r.status < 500) && Date.now() - t0 < 14000; i++) {
      if (i) sleep(i < 3 ? 1200 : 2000);
      try { r = fetch('https://api.bilibili.tv/intl/gateway/web' + path + '&s_locale=vi_VN' + (/[?&]platform=/.test(path) ? '' : '&platform=web'), { headers: PUB.BILI }); } catch (e) { r = null; }
    }
    if (r && r.ok) return JSON.parse(r.text()).data || {};
    if (!r || r.status === 412 || !(r.status > 0 && r.status < 500)) PUB.down = 'bilibili.tv';
    return {};
  },
  // "Nia Liston: The Merciless Maiden" -> "Nia Liston", only when the directory knows no other film that starts with these words
  // ("Sword Art Online: Alicization" stays whole)
  head: function (k) {
    for (var i = 0; i < k.ask.length; i++) {
      var h = String(k.ask[i]).split(/\s*[:：]\s*/), n = PUB.norm(h[0]), bad = false;
      if (h.length < 2 || n.length < 8 || n.indexOf(' ') < 0) continue;
      try {
        var l = PUB.list(PUB.dirs[0], h[0]), same = 0;
        for (var j = 0; j < l.length; j++) {
          if (PUB.same(k, l[j], '')) same++;
          else if ((' ' + PUB.norm(l[j].name) + ' ' + PUB.norm(l[j].origin_name) + ' ').indexOf(' ' + n + ' ') >= 0) bad = true;
        }
        if (same && !bad) return { name: h[0], key: n };
      } catch (e) {}
    }
    return null;
  },
  // Vietnamese-subtitled uploads on bilibili.tv (public search). The title must be exactly "<film> - Tập N"; clips, reviews and
  // uploads in other languages are left out.
  ups: {},
  biliFind: function (k, no) {
    // one film's uploads and short name are remembered while its episode list is built
    var id = k.ask.join('|'), up = PUB.ups[id] = PUB.ups[id] || { ep: {}, by: {} }, ask = [], i, j, q, all = (k.also || []).concat(k.ask);
    if (up.ep[no]) return PUB.biliPick(up, no);
    if (up.head === undefined) up.head = PUB.head(k);
    k.head = up.head;
    for (i = 0; i < all.length && ask.length < 3; i++) if ((q = PUB.query(all[i])).length > 5 && ask.indexOf(q) < 0) ask.push(q);
    if (k.head && ask.indexOf(k.head.name) < 0) ask.push(k.head.name);
    for (i = 0; i < ask.length && !up.ep[no] && PUB.down !== 'bilibili.tv'; i++) {
      try {
        var mods = PUB.biliGet('/v2/search_v2?pn=1&ps=20&keyword=' + encodeURIComponent(ask[i] + ' - Tập ' + no)).modules || [];
        for (j = 0; j < mods.length; j++) {
          var it = mods[j].items || [];
          for (var n = 0; n < it.length; n++) {
            var x = it[n], t = String((x && x.title) || '').normalize('NFC'), e = +((PUB.TAP.exec(t) || [])[1] || 0);
            if (!x || !x.aid || !e || !PUB.biliSame(k, t, x.duration, e)) continue;
            var l = up.ep[e] = up.ep[e] || [], link = 'https://www.bilibili.tv/vi/video/' + x.aid;
            var by = String((x.author && x.author.mid) || x.aid), has = up.by[by] = up.by[by] || {};
            has[e] = 1;
            if (!l.some(function (o) { return o.data === link; })) l.push({ by: by, title: 'BiliBili' + (/vi[eệ]t\s*sub/i.test(t) ? ' Vietsub' : /thuyết minh/i.test(t) ? ' Thuyết minh' : ''), data: link });
          }
        }
      } catch (err) {}
    }
    return PUB.biliPick(up, no);
  },
  // An uploader who has episodes 6, 7, 8 and 10 but no 9 may have numbered 9 as 10 (Nia Liston, 12/2026): used last, and only
  // when nobody else has the episode. Uploads that say Vietsub come first.
  biliPick: function (up, no) {
    var good = [], odd = [], l = up.ep[no] || [];
    for (var i = 0; i < l.length; i++) {
      var h = up.by[l[i].by] || {}, skip = !h[no - 1] && h[no - 2] && h[no - 3] && h[no - 4];
      (skip ? odd : good).push({ title: l[i].title + (skip ? ' (số tập có thể lệch)' : ''), data: l[i].data });
    }
    good.sort(function (a, b) { return /Vietsub/.test(b.title) - /Vietsub/.test(a.title); });
    return (good.length ? good : odd).slice(0, 2);
  },
  TAP: /(?:^|[\s\-–|:.,()\[\]])tập\s*0*(\d+)(?![\d.]|\s*[-–~]\s*\d)/i, // Rhino (Android) knows neither \p{L} nor the range à-ỹ
  biliSame: function (k, title, time, no) {
    var t = String(title || '').normalize('NFC'), m = PUB.TAP.exec(t), p = String(time || '').split(':').map(Number);
    var min = p.length === 3 ? p[0] * 60 + p[1] : p[0];
    if (!m || +m[1] !== no || !(min >= 10 && min <= 70) || /indo|review|tóm tắt|recap|reaction|trailer|preview/i.test(t)) return false;
    var n = PUB.norm(t.replace(m[0], ' ').replace(/\[[^\]]*\]|【[^】]*】|\([^)]*\)|[|].*$/g, ' '));
    if (PUB.season(n) !== k.season) return false;
    if (k.map[n] || k.map[PUB.base(n) + '|']) return true;
    return !!k.head && (n + ' ').indexOf(k.head.key + ' ') === 0;
  },
  biliTrack: function (aid) {
    var d = PUB.biliGet('/playurl?device=wap&aid=' + aid).playurl, l = (d && d.video) || [], au = (d && d.audio_resource && d.audio_resource[0]) || {}, avc = [], all = [];
    for (var i = 0; i < l.length; i++) {
      var r = l[i].video_resource;
      if (!r || !r.url) continue;
      var t = { type: 'native', data: r.url, quality: (l[i].stream_info && l[i].stream_info.desc_words) || 'BiliBili', host: 'https://www.bilibili.tv', mimeType: r.mime_type || 'video/mp4', headers: PUB.BILI };
      if (au.url) t.audios = [{ data: au.url, label: 'Âm thanh gốc' }];
      all.push(t);
      if (/^avc/i.test(r.codecs || '')) avc.push(t);
    }
    if (!all.length) return Response.error('BiliBili không trả luồng phát cho tập này. Thử lại sau ít phút.');
    if (avc.length) all = avc;
    // 360p with picture and sound in one .mp4: the download button of Mangayomi and YomiHub saves one file only, and picks this
    // one because the others end in .m4s (saved without it, the film is silent)
    var one = au.url ? ((PUB.biliGet('/playurl?platform=html5&aid=' + aid).playurl || {}).video || []) : [];
    for (i = 0; i < one.length; i++) {
      var m = one[i].video_resource;
      if (!m || !/^https:\/\/[^?#]+\.mp4([?#]|$)/.test(m.url || '')) continue;
      all.push({ type: 'native', data: m.url, quality: ((one[i].stream_info && one[i].stream_info.desc_words) || '360P') + ' (tải về)', host: 'https://www.bilibili.tv', mimeType: 'video/mp4', headers: PUB.BILI });
      break;
    }
    var sub = PUB.biliSub(aid);
    for (i = 0; sub && i < all.length; i++) all[i].subtitles = [{ data: sub, label: 'Tiếng Việt' }];
    return Response.success(all);
  },
  // the uploader's Vietnamese subtitles (JSON) as a WebVTT data: link; '' when the picture already carries them
  biliSub: function (aid) {
    try {
      var l = PUB.biliGet('/v2/subtitle?aid=' + aid).subtitles || [], u = '', i;
      for (i = 0; i < l.length; i++) if (l[i].lang_key === 'vi') u = l[i].url;
      return u ? PUB.biliVtt(u) : '';
    } catch (e) { return ''; }
  },
  // BiliBili's own subtitle file (JSON), which no player reads, as WebVTT
  biliVtt: function (url) {
    try {
      var i, body = JSON.parse(fetch(url, { headers: PUB.BILI }).text()).body, out = 'WEBVTT\n\n';
      for (i = 0; i < body.length; i++) out += PUB.clock(body[i].from) + ' --> ' + PUB.clock(body[i].to) + '\n' + String(body[i].content).replace(/\n\s*\n/g, '\n').trim() + '\n\n';
      return 'data:text/vtt;base64,' + PUB.b64(out);
    } catch (e) { return ''; }
  },
  clock: function (s) {
    var ms = Math.round(s * 1000), p = function (n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; };
    return p(Math.floor(ms / 3600000), 2) + ':' + p(Math.floor(ms / 60000) % 60, 2) + ':' + p(Math.floor(ms / 1000) % 60, 2) + '.' + p(ms % 1000, 3);
  },
  b64: function (text) {
    var c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', s = encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); }), out = [];
    for (var i = 0; i < s.length; i += 3) {
      var n = (s.charCodeAt(i) << 16) | ((s.charCodeAt(i + 1) || 0) << 8) | (s.charCodeAt(i + 2) || 0);
      out.push(c.charAt(n >> 18) + c.charAt(n >> 12 & 63) + (i + 1 < s.length ? c.charAt(n >> 6 & 63) : '=') + (i + 2 < s.length ? c.charAt(n & 63) : '='));
    }
    return out.join('');
  },
  // opt: year; first, count = first number and number of episodes on the site's page; anime = also ask AniList for other names; uploads = only look at bilibili.tv
  servers: function (names, episode, opt) {
    opt = opt || {};
    var k = PUB.keys(names), no = typeof episode === 'number' ? episode : PUB.ep(episode), year = PUB.year(opt.year), out = [], asked = {}, done = {};
    k.also = []; // the Vietnamese name in a directory, which uploads use
    if (no < 0) return out;
    function look(dir, ask) {
      var found = [];
      for (var i = 0; i < ask.length && i < 6 && !found.length; i++) {
        var q = PUB.query(ask[i]), id = dir.title + q.toLowerCase();
        if (q.length < 3 || asked[id]) continue;
        asked[id] = 1;
        try {
          var list = PUB.list(dir, q);
          // clubc: "dao hai tac" finds nothing, "đao hai tac" does
          if (!list.length && /(^|\s)d/i.test(q)) list = PUB.list(dir, q.replace(/(^|\s)d/gi, '$1đ'));
          found = PUB.pick(k, list, year, opt, opt.anime && dir.animation);
          for (var f = 0; f < found.length; f++) if (found[f].name && k.also.indexOf(found[f].name) < 0) { k.also.push(found[f].name); PUB.learn(k, found[f].name, PUB.norm(found[f].name)); }
        } catch (e) {} // a directory that is down must not stop the next one
      }
      for (i = 0; i < found.length && !done[dir.title]; i++) {
        try {
          var got = PUB.episodes(dir, found[i].slug, no, opt);
          if (got.length) { out = out.concat(got); done[dir.title] = 1; }
        } catch (e) {}
      }
    }
    // plain loops: the async hosts (Mangayomi, LNReader, YomiHub) do not wait for a fetch inside forEach
    // 0.1.6: asks every directory, so the server list of an episode is complete
    for (var a = 0; !opt.uploads && a < PUB.dirs.length; a++) look(PUB.dirs[a], k.ask);
    if (!out.length && opt.anime && !opt.uploads) {
      var al = PUB.aliases(k, year);
      al.names.forEach(function (n) { var y = PUB.norm(n); if (y.length > 2) { k.map[y] = 1; PUB.learn(k, n, y); } });
      year = year || al.year;
      for (a = 0; al.names.length && a < PUB.dirs.length; a++) look(PUB.dirs[a], al.names);
    }
    // 0.1.6.1: no directory has the episode yet
    if (!out.length && opt.anime && no > 0) out = PUB.biliFind(k, no);
    // KKPhim and AnimeAPI often list the same file
    var seen = {};
    out = out.filter(function (s) { if (seen[s.data]) return false; seen[s.data] = 1; return true; });
    // 0.1.8: VSMOV has the film without adverts; KKPhim and AnimeAPI print a line of text over some 25 seconds near minute 3
    var clean = function (s) { return /^VSMOV/.test(s.title); };
    return out.filter(clean).concat(out.filter(function (s) { return !clean(s); }));
  },
  // the site's own servers, then the same episode in the public directories. all = episode names on the page.
  // Never fails: a site that plays by itself must not stop because a directory is down
  add: function (out, names, episode, all, opt) {
    try {
      var o = PUB.span(all || []), k, more;
      for (k in opt || {}) o[k] = opt[k];
      more = PUB.servers(names, episode, o);
      for (var i = 0; i < more.length; i++) if (!out.some(function (s) { return String(s.data).indexOf(more[i].data) >= 0; })) out.push(more[i]);
    } catch (e) {}
    return out;
  },
  // 0.1.6: AVSub, AnimeHay: an episode's link is its stream (a new kind of link would lose the watch history), so the last
  // films opened are remembered and chap.js can tell which film a stream belongs to.
  recent: function (key, slug) {
    try {
      var l = String(localStorage.getItem(key) || '').split('|').filter(function (s) { return s && s !== slug; });
      localStorage.setItem(key, [slug].concat(l).slice(0, 5).join('|'));
    } catch (e) {}
  },
  // the stream itself, then the same episode in the other dubs and directories. filmOf(slug): the source's own function, film of anime-api.clubc.org (a callback would not be awaited by the async hosts)
  film: function (key, site, url) {
    var main = { title: site, data: url }, l = [];
    try { l = String(localStorage.getItem(key) || '').split('|'); } catch (e) {}
    for (var i = 0; i < l.length; i++) {
      if (!l[i]) continue;
      try {
        var m = filmOf(l[i]), eps = (m && m.episodes) || [], cur = null, names = [];
        for (var j = 0; j < eps.length; j++) {
          names.push(eps[j].name);
          if (!cur && String(eps[j].link || '').indexOf(url) >= 0) cur = eps[j];
        }
        if (!cur) continue;
        PUB.at = { id: l[i], names: [m.name, m.origin_name], ep: cur.name }; // 0.1.7: phim và tập của luồng này
        if (cur.server) main.title = site + ' ' + cur.server;
        var opt = PUB.span(names);
        opt.year = PUB.year(m.year || m.publish_year);
        opt.anime = true;
        if (!PUB.until) PUB.until = Date.now() + 5000; // 0.1.7: có luồng để xem rồi, không bắt người xem chờ hết các kho
        return [main].concat(PUB.servers([m.name, m.origin_name], cur.name, opt).filter(function (s) { return s.data !== url; }));
      } catch (e) {}
    }
    return [main];
  }
};
