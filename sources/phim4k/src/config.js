var BASE_URL = "https://phim4k.vip";
try {
  if (typeof DOMAIN_CUSTOM !== 'undefined' && DOMAIN_CUSTOM && DOMAIN_CUSTOM.trim()) {
    BASE_URL = String(DOMAIN_CUSTOM).trim().replace(/\/+$/, "");
  } else if (typeof DOMAIN !== 'undefined' && DOMAIN) {
    BASE_URL = String(DOMAIN).replace(/\/+$/, "");
  }
} catch (e) {}

function p4kFixUrl(url) {
  var u = String(url || '').trim();
  if (!u) return BASE_URL;
  u = u.replace(/^https?:\/\/(?:www\.)?phim4k\.xyz(?=\/|$)/i, BASE_URL);
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf('//') === 0) return 'https:' + u;
  if (u.charAt(0) === '/') return BASE_URL + u;
  return BASE_URL + '/' + u;
}

var G = {
  "tabs": {
    "Phim mới": "/phim-moi-cap-nhat/[page/{p}/]",
    "Phim hot": "/phim-hot/[page/{p}/]",
    "Phim chiếu rạp": "/phim-chieu-rap/[page/{p}/]",
    "Phim bộ": "/phim-bo/[page/{p}/]",
    "Phim lẻ": "/phim-le/[page/{p}/]"
  },
  "search": "/tim-kiem?q={q}[&page={p}]",
  "item": "a.of-card-p",
  "title": ".of-name || :self@title || img@alt",
  "link": ":self@href",
  "cover": "img@img",
  "desc": ".of-origin",
  "next": "a[href*='/page/'][rel=next], .pagination a.next, a.next",
  "d_title": "h1.of-dtitle2 || h1 || meta[property=og:title]@content",
  "d_cover": "meta[property=og:image]@content || .of-dposter img@img",
  "d_desc": "meta[name=description]@content",
  "d_genres": "a[href*='/the-loai/']",
  "ch_list": "a[href*='/xem-phim/']",
  "genre": "a[href*='/the-loai/']"
};
