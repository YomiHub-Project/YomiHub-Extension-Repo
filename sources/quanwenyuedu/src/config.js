var BASE_URL = "https://www.quanwenyuedu.io";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
 "tabs": {
  "奇幻玄幻": "/c/1[-{p}].html",
  "武侠仙侠": "/c/2[-{p}].html",
  "都市官场": "/c/3[-{p}].html",
  "历史军事": "/c/4[-{p}].html",
  "言情穿越": "/c/5[-{p}].html",
  "灵异悬疑": "/c/6[-{p}].html",
  "游戏竞技": "/c/7[-{p}].html",
  "青春耽美": "/c/8[-{p}].html",
  "科幻同人": "/c/9[-{p}].html",
  "经典畅销": "/c/10[-{p}].html",
  "图书杂志": "/c/11[-{p}].html",
  "其它分类": "/c/0[-{p}].html"
 },
 "search": "/index.php?c=xs&a=search&keywords={q}",
 "item": ".top",
 "title": "h3 a || a@title || img@alt",
 "link": "h3 a@href || a@href",
 "cover": "img@img",
 "desc": "p:nth-of-type(2) || p",
 "s_item": ".top",
 "s_title": "h3 a || a@title || img@alt",
 "s_link": "h3 a@href || a@href",
 "s_cover": "img@img",
 "next": ".list_page a:contains(下一页)",
 "d_title": "h1 || meta[property=og:title]@content",
 "d_author": ".top p:contains(作者) span",
 "d_cover": ".top img@img || meta[property=og:image]@content || img@img",
 "d_desc": ".description p || meta[name=description]@content",
 "d_status": ".top p:contains(状态) span",
 "ch_list": "ul.list li a",
 "content": "#content, .articlebody"
};
