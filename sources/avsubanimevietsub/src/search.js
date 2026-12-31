load('config.js');
load('lib_common.js');
load('lib_generic.js');

// AniList GraphQL công khai: đổi tên romaji → tên tiếng Anh / tên khác để khớp API (API chỉ khớp tên Việt/Anh).
function anilistNames(q) {
  var names = [];
  try {
    var body = JSON.stringify({
      query: 'query($s:String){Page(perPage:3){media(search:$s,type:ANIME){title{english romaji} synonyms}}}',
      variables: { s: q }
    });
    var r = fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
      body: body
    });
    if (!r || !r.ok) return names;
    var d = JSON.parse(r.text());
    var list = (d && d.data && d.data.Page && d.data.Page.media) || [];
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.title && m.title.english) names.push(m.title.english);
      var syn = m.synonyms || [];
      for (var j = 0; j < syn.length && j < 3; j++) if (/[\u00C0-\u1EF9]/.test(syn[j]) || /^[\x20-\x7E]+$/.test(syn[j])) names.push(syn[j]);
    }
  } catch (e) {}
  return names;
}

function cleanQuery(q) {
  return String(q || '')
    .replace(/[!?:;,.'"“”‘’()\[\]~|\/\\-]+/g, ' ')
    .replace(/\b\d+(?:st|nd|rd|th)\s+season\b/ig, ' ')
    .replace(/\b(?:season|part|cour|phần|phan)\s*\d+\b/ig, ' ')
    .replace(/\b(?:the\s+)?(?:movie|ova|oad|ona|tv|specials?)(?:\s*\d+)?\b/ig, ' ')
    .replace(/(?:\s|-)hen\b/ig, ' ') // "Soukai no Namida-hen" → AniList khớp "Soukai no Namida
    .replace(/\s+/g, ' ')
    .trim();
}

// Biến thể của một tên: nguyên văn, bỏ đuôi mùa/movie, phần sau dấu ":" / " - " (tên phụ của movie).
function variants(name) {
  var out = [];
  function push(x) { x = String(x || '').trim(); if (x.length >= 3 && out.indexOf(x) === -1) out.push(x); }
  push(name);
  push(cleanQuery(name));
  var parts = String(name || '').split(/\s*[:：]\s*|\s+[-–]\s+/);
  for (var i = 1; i < parts.length; i++) { push(parts[i]); push(cleanQuery(parts[i])); }
  if (parts.length > 1) push(cleanQuery(parts[0]));
  return out;
}

function apiFind(q, p) { if (G.slow) return null; try { var r = apiSearch(q, p); return r.list.length ? r : null; } catch (e) { return null; } }

// Trang chặn ứng dụng: phim hoạt hình cùng tên trong danh sách công khai của NguonC mà kho phát được chưa có.
// 0.1.6: mỗi phim phải hỏi thêm vài tên khác, nên giới hạn thời gian; kho phát được đã có kết quả thì chỉ bổ sung nhanh.
function ncItems(q, have, found) {
  var stop = Date.now() + (found ? 3000 : 12000), l = ncSearch(cleanQuery(q) || q), out = [];
  if (!l.length && cleanQuery(q.split(/[:：]/)[0]) !== cleanQuery(q)) l = ncSearch(cleanQuery(q.split(/[:：]/)[0]));
  for (var i = 0; i < l.length && i < 6 && out.length < 4 && Date.now() < stop; i++) {
    var a = nameKey(l[i].name), b = nameKey(l[i].origin_name);
    if ((a && have[a]) || (b && have[b])) continue;
    var f = ncFilm(l[i].slug);
    if (!f || !f.anime) continue;
    // cùng phim nhưng kho phát được đặt tên khác ("Shinja Zero…" = "Full Clearing Another World…"): dùng mục của kho đó
    var ask = variants(f.origin_name), more = variants(f.name), same = null;
    for (var j = 0; j < more.length; j++) if (ask.indexOf(more[j]) === -1) ask.push(more[j]);
    for (var n = 0; n < ask.length && n < 8 && !same && Date.now() < stop; n++) {
      var r = apiFind(ask[n], 1);
      for (var k = 0; r && k < r.list.length && !same; k++) {
        var ka = nameKey(r.list[k].name), kb = nameKey(r.list[k].origin_name);
        if ((ka && (ka === a || ka === b)) || (kb && (kb === a || kb === b))) same = r.list[k];
      }
    }
    // hết giờ mà chưa đối chiếu xong: bỏ qua để không hiện một phim hai lần
    if (!same && n < ask.length && n < 8 && found && !G.slow) break;
    if (a) have[a] = 1;
    if (b) have[b] = 1;
    out.push(same ? movieItem(same) : { name: f.name, link: NC_URL + '/phim/' + f.slug, cover: f.cover, description: [f.origin_name, f.progress].filter(function (x) { return x; }).join(' • '), host: BASE_URL });
  }
  return out;
}

// Phim phát được trong app (JSON công khai) xếp trước, rồi tới phim khác của trang; cả hai không có thì thử tên khác từ AniList.
function execute(q, page) {
  var p = C.page(page), key = String(q || '').trim(), r, i, k, items = [], more = false, have = {}, blocked = '';
  if (!key) return Response.success([]);
  r = apiFind(key, p);
  if (r) {
    items = r.list.map(movieItem);
    more = r.more;
    r.list.forEach(function (m) { have[nameKey(m.name)] = have[nameKey(m.origin_name)] = 1; });
  }
  try {
    var path = '/tim-kiem/' + encodeURIComponent(key.replace(/[\/?#%]+/g, ' ').trim()).replace(/%20/g, '+') + '/', doc = siteDoc(path + (p > 1 ? 'trang-' + p + '.html' : ''));
    siteItems(doc).forEach(function (x) { var nk = nameKey(x.name); if (!nk || !have[nk]) items.push(x); });
    more = more || doc.select('a[href*="trang-' + (p + 1) + '.html"]').size() > 0;
  } catch (e) { blocked = String((e && e.message) || e); }
  if (blocked && p === 1) items = items.concat(ncItems(key, have, items.length > 0));
  if (items.length || p > 1) return Response.success(items, C.next(more && items.length > 0, p));
  var tries = variants(key);
  for (i = 0; i < tries.length; i++) if ((r = apiFind(tries[i], 1))) return Response.success(r.list.map(movieItem));
  var names = anilistNames(cleanQuery(key) || key);
  for (i = 0; i < names.length && i < 6; i++) {
    var v = variants(names[i]);
    for (k = 0; k < v.length; k++) if ((r = apiFind(v[k], 1))) return Response.success(r.list.map(movieItem));
  }
  // không im lặng: trang có thể có phim này nhưng đang chặn ứng dụng
  if (blocked) return Response.error(blocked);
  return Response.success([]);
}
