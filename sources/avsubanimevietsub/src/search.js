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

function apiFind(q, p) { try { var r = apiSearch(q, p); return r.list.length ? r : null; } catch (e) { return null; } }

// Phim phát được trong app (JSON công khai) xếp trước, rồi tới phim khác của trang; cả hai không có thì thử tên khác từ AniList.
function execute(q, page) {
  var p = C.page(page), key = String(q || '').trim(), r, i, k, items = [], more = false, have = {};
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
  } catch (e) {}
  if (items.length || p > 1) return Response.success(items, C.next(more && items.length > 0, p));
  var tries = variants(key);
  for (i = 0; i < tries.length; i++) if ((r = apiFind(tries[i], 1))) return Response.success(r.list.map(movieItem));
  var names = anilistNames(cleanQuery(key) || key);
  for (i = 0; i < names.length && i < 6; i++) {
    var v = variants(names[i]);
    for (k = 0; k < v.length; k++) if ((r = apiFind(v[k], 1))) return Response.success(r.list.map(movieItem));
  }
  return Response.success([]);
}
