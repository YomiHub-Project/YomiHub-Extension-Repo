var BASE_URL = "https://xoilacvcl.tv";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}
var G = {
  "tabs": {
    "Trực tiếp": "/"
  },
  "search": "/?s={q}",
  "item": "div.main-grid-match",
  "link": "a.redirectPopup@href || a[href*=/truc-tiep/]@href",
  "title": "a.redirectPopup@title || a[href*=/truc-tiep/]@title",
  "cover": "img.gmd-comp_logo@src || img@src",
  "d_title": "h1 || meta[property=og:title]@content",
  "d_cover": "meta[property=og:image]@content || img.team-logo-0@src || img@src",
  "d_desc": "meta[property=og:description]@content || meta[name=description]@content",
  "single": "Xem trực tiếp"
};

function xlNorm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
    .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
    .replace(/[ìíịỉĩ]/g, 'i')
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
    .replace(/[ùúụủũưừứựửữ]/g, 'u')
    .replace(/[ỳýỵỷỹ]/g, 'y')
    .replace(/đ/g, 'd');
}

function xlParseMatches(doc) {
  var live = [], other = [], seen = {};
  var cards = doc.select('div.main-grid-match');
  for (var i = 0; i < cards.size(); i++) {
    var el = cards.get(i);
    var a = el.select('a.redirectPopup, a[href*="/truc-tiep/"]').first();
    var href = a ? a.attr('href') : '';
    if (!href) {
      var dv = el.select('div.grid-match[href]').first();
      if (dv) href = dv.attr('href');
    }
    var link = C.fix(href);
    if (!link || seen[link]) continue;
    seen[link] = true;
    var title = (a && (a.attr('title') || a.text())) || '';
    if (!title) {
      var dv2 = el.select('div.grid-match[title]').first();
      if (dv2) title = dv2.attr('title');
    }
    if (!title) {
      var hm = el.select('.gmd-home_team .team-name-group').text().trim();
      var aw = el.select('.gmd-away_team .team-name-group').text().trim();
      var dt = el.select('.gmd-match-date').text().trim();
      if (hm && aw) title = hm + ' vs ' + aw + (dt ? ' (' + dt + ')' : '');
    }
    title = String(title || '').trim();
    if (!title) continue;
    var imgEl = el.select('img.gmd-comp_logo, img.team-logo-0, img').first();
    var cover = C.img(imgEl);
    var status = String(el.attr('data-status') || '');
    var league = String(el.attr('data-league') || '');
    var runtime = parseInt(el.attr('data-runtime') || '0', 10) || 0;
    var isLive = status === '2' || status === '3' || status === '4' || status === '5' || status === '6' || status === '7';
    var desc = (isLive ? '🔴 Đang đá' : 'Sắp diễn ra') + (league ? ' • ' + league : '');
    var obj = { name: title, link: link, cover: cover, description: desc, host: BASE_URL, _rt: runtime };
    if (isLive) live.push(obj); else other.push(obj);
  }
  // Prefer most recently started live matches first so popular[0] is actively streaming
  live.sort(function (a, b) { return b._rt - a._rt; });
  var out = live.concat(other);
  if (!out.length) {
    var anchors = doc.select('a.match-horizontals-item[href*="/truc-tiep/"], a[href*="/truc-tiep/"]');
    for (var j = 0; j < anchors.size(); j++) {
      var an = anchors.get(j);
      var l2 = C.fix(an.attr('href'));
      if (!l2 || seen[l2]) continue;
      seen[l2] = true;
      var t2 = String(an.attr('title') || an.text() || '').replace(/\s+/g, ' ').trim();
      if (!t2) continue;
      var im2 = an.select('img').first();
      out.push({ name: t2, link: l2, cover: C.img(im2), description: 'Trực tiếp bóng đá', host: BASE_URL });
    }
  }
  for (var k = 0; k < out.length; k++) delete out[k]._rt;
  return out;
}
