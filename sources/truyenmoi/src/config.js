var BASE_URL = "https://truyenmoi.app";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
try { if (CONFIG_URL) BASE_URL = String(CONFIG_URL).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/truyen[?page={p}]",
  "Tiên Hiệp": "/truyen/the-loai/tien-hiep[?page={p}]",
  "Huyền Huyễn": "/truyen/the-loai/huyen-huyen[?page={p}]",
  "Đô Thị": "/truyen/the-loai/do-thi[?page={p}]",
  "Ngôn Tình": "/truyen/the-loai/ngon-tinh[?page={p}]"
 },
 "search": "/truyen?search={q}[&page={p}]",
 "item": "#stories-container article",
 "title": "a@title || h3",
 "link": "a@href",
 "cover": "img@img",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_cover": "meta[property=og:image]@content || img@img",
 "d_author": "a[href*='/tac-gia/']",
 "d_desc": "meta[name=description]@content",
 "d_genres": "a[href*='/truyen/the-loai/']",
 "ch_list": "a[href*='/chuong-']",
 "content": "#chapter-content, .chapter-content",
 "genre": "a[href*='/truyen/the-loai/']"
};
