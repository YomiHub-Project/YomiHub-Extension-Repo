var BASE_URL = "https://www.75zw.org";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}

var TABS = [
  { title: "书库", input: "/shuku/" },
  { title: "总点击", input: "/shuku/allvisit_0_0_1.html" },
  { title: "月点击", input: "/shuku/monthvisit_0_0_1.html" },
  { title: "总推荐", input: "/shuku/allvote_0_0_1.html" },
  { title: "总收藏", input: "/shuku/goodnum_0_0_1.html" },
  { title: "完本", input: "/shuku/0_0_2_1.html" }
];

var GENRES = [
  { title: "玄幻奇幻", input: "/shuku/0_1_0_1.html" },
  { title: "武侠仙侠", input: "/shuku/0_2_0_1.html" },
  { title: "都市生活", input: "/shuku/0_3_0_1.html" },
  { title: "历史军事", input: "/shuku/0_4_0_1.html" },
  { title: "游戏竞技", input: "/shuku/0_5_0_1.html" },
  { title: "科幻未来", input: "/shuku/0_6_0_1.html" },
  { title: "恐怖悬疑", input: "/shuku/0_7_0_1.html" },
  { title: "其他类型", input: "/shuku/0_8_0_1.html" },
  { title: "古代言情", input: "/shuku/0_9_0_1.html" },
  { title: "现代言情", input: "/shuku/0_10_0_1.html" },
  { title: "幻想奇缘", input: "/shuku/0_11_0_1.html" },
  { title: "游戏情缘", input: "/shuku/0_12_0_1.html" },
  { title: "浪漫青春", input: "/shuku/0_13_0_1.html" },
  { title: "言情美文", input: "/shuku/0_14_0_1.html" },
  { title: "科幻灵异", input: "/shuku/0_15_0_1.html" }
];

function absUrl75(u) {
  u = String(u || "").trim();
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return BASE_URL + u;
  return BASE_URL + "/" + u;
}

function parseBookId75(url) {
  var m = String(url || "").match(/xiaoshuo(\d+)\.html/i) || String(url || "").match(/\/(\d+)\/(?:\d+\.html)?$/);
  return m ? m[1] : "";
}
