var BASE_URL = "https://www.sobqg.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "Mới cập nhật": "/"
 },
 "item": "ul.g_row.hom-rec > li.g_col_2.mb20, ul.g_row.hom-books > li.g_col_2",
 "title": "h3",
 "link": "a@href",
 "cover": "img@img",
 "d_title": ".det-info h1 || div.g_col_8 h1 || meta[property=og:title]@content",
 "d_author": ".det-info .ttl a",
 "d_cover": ".det-info .cover img@img || meta[property=og:image]@content || img@img",
 "d_desc": ".det-abt || meta[property=og:description]@content || meta[name=description]@content",
 "content": "#artWrap, #TextContent.read-content"
};
