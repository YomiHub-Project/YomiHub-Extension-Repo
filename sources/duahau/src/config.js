var BASE_URL = "https://www.zuanqianyi.com";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "req": { "charset": "gbk" },
  "tabs": {
    "Mới cập nhật": "/modules/article/articlelist.php?fullflag=0[&page={p}]",
    "Bảng xếp hạng": "/modules/article/toplist.php?sort=allvisit"
  },
  "search": "/modules/article/search.php?searchtype=articlename&searchkey={q}",
  "d_title": "h3.book_name a || h3.book_name || h1",
  "d_cover": ".book_info_top_l img@img",
  "d_author": "p.author",
  "d_desc": ".jianjieneirong",
  "ch_list": "ul.section_list li a",
  "content": ".chapter_con",
  "c_title": "h1 || .section_title"
};

function normZqyUrl(u) {
  if (!u) return "";
  u = String(u).trim();
  if (!u) return "";
  u = u.replace(/^https?:\/\/(?:www\.|xgmf\.)?zuanqianyi\.com\/+/i, BASE_URL + "/");
  if (u.indexOf("//") === 0) u = "https:" + u;
  else if (u.charAt(0) === "/") u = BASE_URL + u;
  else if (!/^https?:\/\//i.test(u)) u = BASE_URL + "/" + u;
  return u.replace(/([^:])\/\/+/g, "$1/");
}

function toBookInfoUrl(u) {
  var nu = normZqyUrl(u);
  var m = /[?&](?:aid|id)=(\d+)/.exec(nu);
  if (m && /reader\.php/i.test(nu)) return BASE_URL + "/modules/article/articleinfo.php?id=" + m[1];
  return nu;
}

function zqyCover(id) {
  var n = parseInt(id, 10);
  if (isNaN(n) || n <= 0) return "";
  return BASE_URL + "/files/article/image/" + Math.floor(n / 1000) + "/" + n + "/" + n + "s.jpg";
}
