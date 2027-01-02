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
function moyueJson(url, label) {
  var hdrs = {
    "Accept": "application/json",
    "Referer": BASE_URL + "/"
  };
  var r = null;
  for (var attempt = 0; attempt < 2; attempt++) {
    r = C.get(url, { headers: hdrs });
    if (r && r.ok) break;
    var st = r ? r.status : 0;
    if (st === 0 || st === 502 || st === 503 || st === 504) {
      if (attempt === 0) { sleep(600); continue; }
    }
    break;
  }
  if (!r || !r.status) {
    throw new Error("KẾT NỐI: Không kết nối được tới moyue.app khi " + label + " (HTTP 0 / quá thời gian chờ). Mạng hoặc máy chủ tạm thời không ổn định, vui lòng thử lại sau.");
  }
  if (r.status === 429) {
    throw new Error("QUÁ NHANH: moyue.app tạm giới hạn yêu cầu (HTTP 429) khi " + label + ". Đợi một lát rồi thử lại.");
  }
  if (r.status === 401 || r.status === 403) {
    throw new Error("ĐĂNG NHẬP: moyue.app từ chối truy cập (HTTP " + r.status + ") khi " + label + ". Khách chỉ đọc được 5 chương/ngày/IP; mở nguồn bằng WebView trong ứng dụng để đăng nhập.");
  }
  C.check(r, url);
  var raw = "";
  try {
    raw = r.text() || "";
  } catch (e1) {
    throw new Error("Không đọc được phản hồi từ moyue.app khi " + label + ".");
  }
  if (!raw || !raw.trim()) {
    throw new Error("Máy chủ moyue.app trả phản hồi rỗng khi " + label + ". Vui lòng thử lại sau.");
  }
  try {
    return JSON.parse(raw);
  } catch (e2) {
    throw new Error("Phản hồi từ moyue.app không phải JSON hợp lệ khi " + label + " (có thể máy chủ đang bảo trì hoặc chặn tạm thời).");
  }
}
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
