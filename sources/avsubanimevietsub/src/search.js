load('config.js');
load('lib_common.js');
load('lib_generic.js');

// 0.1.2: tìm kiếm nhiều tầng. API (KKPhim) chỉ khớp tên tiếng Việt / tiếng Anh, không khớp tên romaji
// ("Yasei no Last Boss ga Arawareta! 2nd Season" → 0 kết quả, log YomiHub 06–10/12). Trang AnimeVietsub
// (animevietsub.zone, tìm bằng /tim-kiem/<từ+khoá>/) khớp romaji và có tên tiếng Anh ở .SubTitle → dùng tên đó
// tìm lại trên API để vẫn phát luồng m3u8 trực tiếp. Không còn ném lỗi "không kết nối … tên miền dự phòng".
var S_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
// Chỉ tên miền còn sống (13/12/2026: .news/.best/.bid/.sale/.nl hết giờ kết nối 10 s mỗi miền → bỏ khỏi vòng tìm).
var SITE_DOMAINS = ['https://animevietsub.zone'];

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
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': S_UA },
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

function apiSearch(q, p) {
  if (!q) return null;
  try {
    var res = fetch(API_URL + '/api/v1/search?q=' + encodeURIComponent(q) + '&page=' + (p || 1), {
      headers: { 'User-Agent': S_UA }
    });
    if (!res || !res.ok) return null;
    var d = JSON.parse(res.text());
    var mv = d && d.data && d.data.movies;
    if (!mv || !mv.data || !mv.data.length) return null;
    var items = [];
    for (var i = 0; i < mv.data.length; i++) {
      var m = mv.data[i];
      if (!m || !m.slug) continue;
      var cover = m.poster_url || m.thumb_url || '';
      if (cover && cover.indexOf('http') !== 0) cover = API_URL + cover;
      items.push({
        name: m.name,
        link: BASE_URL + '/phim/' + m.slug,
        cover: cover,
        description: [m.origin_name, m.episode_current].filter(function (x) { return x; }).join(' • '),
        host: BASE_URL
      });
    }
    return items.length ? { items: items, hasNext: mv.current_page < mv.last_page } : null;
  } catch (e) {
    return null;
  }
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

function apiSearchAny(name) {
  var v = variants(name);
  for (var i = 0; i < v.length; i++) {
    var r = apiSearch(v[i], 1);
    if (r) return r;
  }
  return null;
}

function siteGet(url, dom) {
  try {
    var r = fetch(url, { headers: { 'User-Agent': S_UA, 'Referer': dom + '/' } });
    if (r && r.ok) {
      var t = r.text();
      if (t && !/cf_chl|challenge-platform|Just a moment/i.test(t)) return Html.parse(t, url);
    }
  } catch (e) {}
  return null;
}

function siteSearch(q) {
  if (!q) return null;
  var kw = encodeURIComponent(q).replace(/%20/g, '+');
  for (var i = 0; i < SITE_DOMAINS.length; i++) {
    var dom = SITE_DOMAINS[i];
    var doc = siteGet(dom + '/tim-kiem/' + kw + '/', dom);
    if (!doc) continue;
    var els = doc.select('.TPostMv');
    var out = [];
    var seen = {};
    for (var j = 0; j < els.size(); j++) {
      var el = els.get(j);
      var a = el.select('a').first();
      if (!a) continue;
      var href = a.attr('href');
      if (!href || seen[href]) continue;
      seen[href] = true;
      if (href.indexOf('http') !== 0) href = dom + (href.charAt(0) === '/' ? '' : '/') + href;
      var t = el.select('.Title').first();
      var img = el.select('img').first();
      out.push({
        name: (t ? t.text() : a.attr('title') || '').trim(),
        link: href,
        cover: img ? (img.attr('src') || img.attr('data-src') || '') : '',
        description: 'AnimeVietsub',
        host: dom
      });
    }
    if (out.length) return { dom: dom, items: out };
  }
  return null;
}

function siteAltNames(item, dom) {
  var names = [];
  var doc = siteGet(item.link, dom);
  if (!doc) return names;
  var sub = doc.select('.SubTitle').first();
  if (sub && sub.text()) names.push(sub.text().trim());
  var h1 = doc.select('h1.Title').first();
  if (h1 && h1.text()) names.push(h1.text().trim());
  return names;
}

function execute(q, page) {
  var p = C.page(page);
  var keyword = String(q || '').trim();
  if (!keyword) return Response.success([]);

  // 1. API như cũ (giữ phân trang)
  var r = apiSearch(keyword, p);
  if (r) return Response.success(r.items, C.next(r.hasNext, p));
  if (p > 1) return Response.success([]);

  var items = [];
  var seen = {};
  function add(list, max) {
    for (var i = 0; i < list.length && (!max || i < max); i++) {
      if (!seen[list[i].link]) {
        seen[list[i].link] = true;
        items.push(list[i]);
      }
    }
  }

  // 2. Bỏ đuôi mùa/phần/movie rồi tìm lại trên API
  var cq = cleanQuery(keyword);
  if (cq && cq.toLowerCase() !== keyword.toLowerCase()) {
    r = apiSearch(cq, 1);
    if (r) add(r.items);
  }

  // 3. AniList: tên tiếng Anh / tên khác → API
  if (!items.length) {
    var qv = variants(keyword);
    var al = [];
    for (var b = 0; b < qv.length && !al.length && b < 4; b++) al = anilistNames(qv[b]);
    for (var a = 0; a < al.length && items.length < 8; a++) {
      var ra = apiSearchAny(al[a]);
      if (ra) add(ra.items, 4);
    }
  }

  // 4. Tìm trên trang AnimeVietsub (khớp romaji) → tên Anh/Việt → API. Một yêu cầu thường; trang chặn thì bỏ qua.
  var s = null;
  if (!items.length) {
    s = siteSearch(keyword) || (cq && cq !== keyword ? siteSearch(cq) : null);
    if (s) {
      for (var i = 0; i < s.items.length && i < 2 && items.length < 8; i++) {
        var cands = [s.items[i].name].concat(siteAltNames(s.items[i], s.dom));
        for (var k = 0; k < cands.length; k++) {
          var c = cands[k];
          var rr = apiSearchAny(c);
          if (rr) { add(rr.items, 4); break; }
        }
      }
    }
  }

  // 5. Không ánh xạ được sang API → trả kết quả của trang (không báo lỗi)
  if (!items.length && s) add(s.items);

  // 6. Dự phòng cũ: movies.xml của tên miền đang chọn
  if (!items.length) {
    try {
      var rXml = fetchWithDomainFallback('/movies.xml');
      var docXml = rXml.html();
      var itemEls = docXml.select('item');
      var kLower = (cq || keyword).toLowerCase();
      for (var x = 0; x < itemEls.size() && items.length < 30; x++) {
        var el = itemEls.get(x);
        var title = el.select('title').text();
        var link = el.select('link').text() || el.select('guid').text();
        if (title && link && title.toLowerCase().indexOf(kLower) !== -1) {
          add([{ name: title.trim(), link: C.fix(link.trim()), cover: '', description: '', host: BASE_URL }]);
        }
      }
    } catch (e) {}
  }

  return Response.success(items);
}
