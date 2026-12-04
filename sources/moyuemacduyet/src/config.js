var BASE_URL = "https://moyue.app";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var G = {
  "tabs": {
    "番茄": "番茄",
    "七喵小说": "七喵小说",
    "书奇小说": "书奇小说",
    "企鹅阅读": "企鹅阅读",
    "得间阅读": "得间阅读",
    "塔读": "塔读",
    "精品限免": "精品限免"
  }
};
function parseMoyueUrl(u) {
  var s = String(u || "");
  var m = /\/(?:book|read)\/([^/?#]+)(?:\/([^/?#]+))?/.exec(s);
  if (!m) return { source: "番茄", bookId: "", chapId: "" };
  var raw = m[1];
  try { raw = decodeURIComponent(raw); } catch (e) {}
  var idx = raw.indexOf(":");
  var src = idx > 0 ? raw.slice(0, idx) : "番茄";
  var bid = idx > 0 ? raw.slice(idx + 1) : raw;
  var cid = m[2] || "";
  try { cid = decodeURIComponent(cid); } catch (e) {}
  return { source: src, bookId: bid, chapId: cid };
}
function mapMoyueBooks(list, fallbackSource) {
  var out = [];
  for (var i = 0; i < (list || []).length; i++) {
    var b = list[i];
    if (!b || !b.book_id || !b.book_name) continue;
    var srcs = b.sources || b.source_list || [];
    var src = b.source || (srcs.length ? srcs[0] : "") || fallbackSource || "番茄";
    var descParts = [];
    if (b.author) descParts.push(String(b.author).trim());
    if (b.category) descParts.push(String(b.category).trim());
    if (b.abstract) descParts.push(String(b.abstract).replace(/\s+/g, " ").trim());
    out.push({
      name: String(b.book_name).trim(),
      link: BASE_URL + "/book/" + encodeURIComponent(src) + ":" + encodeURIComponent(String(b.book_id)),
      cover: String(b.cover || b.thumb_url || "").trim(),
      description: descParts.join(" — "),
      host: BASE_URL
    });
  }
  return out;
}
