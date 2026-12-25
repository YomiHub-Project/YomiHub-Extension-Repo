var BASE_URL = "https://medoctruyen.vn";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}

var MEDOC = {
  api: function (path) {
    return C.json(BASE_URL + path);
  },
  slugFromUrl: function (url) {
    var u = String(url || "").trim().replace(/[?#].*$/, "").replace(/\/+$/, "");
    var m = /^https?:\/\/[^/]+\/([^/]+)(?:\/chuong-\d+)?$/i.exec(u);
    if (!m) return "";
    var s = decodeURIComponent(m[1]);
    if (/^(?:browse|api|terms|privacy|login|register|search|tim-kiem|account|profile|library)$/i.test(s)) return "";
    return s;
  },
  genreFromUrl: function (url) {
    var m = /[?&]genre=([^&#]+)/i.exec(String(url || ""));
    if (!m) return "";
    try { return decodeURIComponent(m[1]).trim(); } catch (e) { return m[1].trim(); }
  },
  queryParam: function (url, name) {
    var m = new RegExp("[?&]" + name + "=([^&#]+)", "i").exec(String(url || ""));
    if (!m) return "";
    try { return decodeURIComponent(m[1]).trim(); } catch (e) { return m[1].trim(); }
  },
  mapStoryList: function (result, page) {
    if (!result || !Array.isArray(result.data) || !result.pagination ||
        typeof result.pagination.total_pages !== "number" ||
        !isFinite(result.pagination.total_pages) || result.pagination.total_pages < 0 ||
        Math.floor(result.pagination.total_pages) !== result.pagination.total_pages) {
      return Response.error("Dữ liệu danh sách truyện không hợp lệ");
    }
    var items = [];
    for (var i = 0; i < result.data.length; i++) {
      var story = result.data[i];
      if (!story || typeof story.slug !== "string" || !story.slug ||
          typeof story.title_translated !== "string" || !story.title_translated) {
        return Response.error("Dữ liệu truyện không hợp lệ");
      }
      items.push({
        name: story.title_translated,
        link: BASE_URL + "/" + encodeURIComponent(story.slug),
        cover: story.cover_url || "",
        description: story.author_translated || "",
        host: BASE_URL
      });
    }
    return Response.success(items, C.next(page < result.pagination.total_pages, page));
  },
  escapeHtml: function (s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  },
  textToHtml: function (txt) {
    var s = String(txt || "").replace(/\r\n?/g, "\n").trim();
    if (!s) return "";
    var paras = s.split(/\n+/);
    var out = [];
    for (var i = 0; i < paras.length; i++) {
      var line = paras[i].trim();
      if (line) out.push("<p>" + MEDOC.escapeHtml(line) + "</p>");
    }
    return out.join("\n");
  }
};

var G = {
  "tabs": {
    "Mới cập nhật": "all",
    "Truyện nam": "audience:male",
    "Truyện nữ": "audience:female"
  },
  "search": "/api/stories?q={q}&page={p}&page_size=20",
  "content": "p[class*='mb-[1.2em]'], div.whitespace-pre-line"
};
