var BASE_URL = "https://truyen.moe";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/manga[?page={p}]",
  "Xem nhiều": "/manga?sort=views_desc[&page={p}]",
  "Nhiều chương": "/manga?sort=chapters_desc[&page={p}]",
  "Hoàn thành": "/manga?status=Ho%C3%A0n%20th%C3%A0nh[&page={p}]"
 },
 "search": "/manga?q={q}[&page={p}]",
 "item": "article.manga-card",
 "title": "h3 || .manga-card__title || img@alt",
 "link": "a[href*=/manga/]@href",
 "next": "a:contains(Sau), a[rel=next]",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || .thumb img@img || .poster img@img || img@img",
 "d_desc": "meta[name=description]@content",
 "ch_list": "a[href*=chuong], a[href*=chap], a[href*=tap-], a[href*=episode]"
};
