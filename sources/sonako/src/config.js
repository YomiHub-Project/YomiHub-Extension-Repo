var BASE_URL = "https://sonako.fandom.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
// Vietnamese wiki at /vi, read through the MediaWiki API (no page scripts, so no ads and no ad-block notice).
// One page per series; its chapters are separate pages named "<series> Tập 1 Chương 1".
var SN = {
  skip: /^(Trang_Chính|Sonako_Light_Novel|Lịch_sử_cập_nhật|Đặc_biệt:|Special:|Thể_loại:|Category:|Tập_tin:|File:|Bản_mẫu:|Template:|Thảo_luận|Talk:|Thành_viên|User|Sonako:|Trợ_giúp:|Help:|MediaWiki:|Blog|Diễn_đàn:|Forum:|Message_Wall|Tường_tin_nhắn)/i,
  part: /[\s_:,\-–]+(?:Tập|Volume|Vol|Quyển|Chương|Chapter|Phần|Minh_họa|Mở_đầu|Lời_bạt|Lời_kết|Ngoại_truyện|Toàn_tập|Full_text|Prologue|Epilogue)(?=[\s_:.,\-–\d]|$)/i,
  genres: { 'Action': 'Hành động', 'Adventure': 'Phiêu lưu', 'Comedy': 'Hài hước', 'Drama': 'Drama', 'Ecchi': 'Ecchi', 'Fantasy': 'Fantasy', 'Harem': 'Harem', 'Mature': 'Mature', 'Mystery': 'Bí ẩn', 'Original Light Novel': 'Truyện sáng tác', 'Psychological': 'Tâm lý', 'Romance': 'Tình cảm', 'School Life': 'Học đường', 'Sci-fi': 'Khoa học viễn tưởng', 'Seinen': 'Seinen', 'Shounen': 'Shounen', 'Slice of life': 'Đời thường', 'Supernatural': 'Siêu nhiên' },
  api: function (query) { return C.json(BASE_URL + '/vi/api.php?' + query + '&format=json&formatversion=2'); },
  parse: function (url, props) {
    var r = SN.api('action=parse&redirects=1&disableeditsection=1&prop=' + props + '&page=' + encodeURIComponent(SN.title(url)));
    if (!r.parse) throw new Error('Trang này không còn trên wiki Sonako');
    return r.parse;
  },
  key: function (title) { return String(title || '').trim().replace(/ /g, '_'); },
  title: function (url) {
    var t = String(url || '').replace(/^https?:\/\/[^\/]+/i, '').replace(/^\/(?:vi\/)?wiki\//, '').split(/[?#]/)[0];
    try { t = decodeURIComponent(t); } catch (e) {}
    return SN.key(t);
  },
  link: function (title) { return BASE_URL + '/vi/wiki/' + encodeURIComponent(SN.key(title)).replace(/%2F/g, '/').replace(/%3A/g, ':'); },
  // chapter page title -> title of its series page
  series: function (title) {
    var t = SN.key(title), i = t.search(SN.part);
    return i > 0 ? t.slice(0, i) : t;
  },
  // page titles (at most 50) -> list items; pages that do not exist are dropped, redirects are followed
  items: function (titles) {
    var names = [], out = [], to = {}, page = {}, seen = {}, i;
    for (i = 0; i < titles.length; i++) { var t = SN.key(titles[i]); if (t && !SN.skip.test(t) && names.indexOf(t) < 0) names.push(t); }
    if (!names.length) return out;
    var q = SN.api('action=query&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=320&pilimit=50&titles=' + encodeURIComponent(names.join('|'))).query;
    (q.normalized || []).concat(q.redirects || []).forEach(function (m) { to[SN.key(m.from)] = SN.key(m.to); });
    (q.pages || []).forEach(function (p) { if (!p.missing && !p.invalid) page[SN.key(p.title)] = p; });
    for (i = 0; i < names.length; i++) {
      var n = names[i];
      for (var hop = 0; hop < 3 && !page[n] && to[n]; hop++) n = to[n];
      if (!page[n] || seen[n]) continue;
      seen[n] = 1;
      out.push({ name: n.replace(/_/g, ' '), link: SN.link(n), cover: page[n].thumbnail ? page[n].thumbnail.source : '', description: '', host: BASE_URL });
    }
    return out;
  },
  slice: function (titles, page) {
    var p = C.page(page), from = (p - 1) * 40;
    return Response.success(SN.items(titles.slice(from, from + 40)), C.next(from + 40 < titles.length, p));
  }
};
