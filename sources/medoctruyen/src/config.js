// 0.1.7 (01/01/2027): medoctruyen.vn chuyển hướng 301 sang xemtruyenchu.com và giữ nguyên truyện
// (/<slug> -> /truyen/<slug>, /<slug>/chuong-N -> /truyen/<slug>/chuong/N). Trang mới trả sẵn HTML, không cần API.
var BASE_URL = "https://xemtruyenchu.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}

var G = {
  "tabs": {
    "Khám phá": "/kham-pha[?trang={p}]",
    "Truyện nam": "/kham-pha?kenh=nam[&trang={p}]",
    "Truyện nữ": "/kham-pha?kenh=nu[&trang={p}]"
  },
  "search": "/kham-pha?q={q}[&trang={p}]",
  "pageParam": "trang",
  "pageSize": 8,
  "item": "article",
  "title": "h3 a",
  "link": "h3 a@href",
  "cover": "img@img",
  "desc": "p",
  "d_title": "h1",
  "d_author": "h1 + p span",
  "d_cover": "header img[referrerpolicy]@src || meta[property=og:image]@content",
  "d_desc": "#gioi-thieu + div || meta[name=description]@content",
  "d_genres": "header a[href*='the-loai=']"
};

// Truyện lưu từ bản cũ giữ link medoctruyen.vn/<slug>[/chuong-N][?sid=…&cid=…].
var MEDOC = {
  parts: function (url) {
    var p = String(url || '').trim().replace(/[?#].*$/, '').replace(/^https?:\/\/[^\/]+/i, '').replace(/^\/+|\/+$/g, '');
    var m = /^(?:truyen\/)?([^\/]+)(?:\/chuong[-\/](\d+))?$/.exec(p);
    if (!m || /^(?:kham-pha|xep-hang|phim|blog|tu-sach|browse|truyen)$/.test(m[1])) return null;
    return { slug: m[1], no: m[2] || '' };
  },
  story: function (url) { var s = MEDOC.parts(url); return s ? BASE_URL + '/truyen/' + s.slug : ''; }
};
