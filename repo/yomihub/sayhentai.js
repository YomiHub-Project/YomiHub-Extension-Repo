const mangayomiSources = [{"name":"SayHentai (18+)","lang":"vi","id":920260024,"baseUrl":"https://sayhentai.cx","apiUrl":"","iconUrl":"https://raw.githubusercontent.com/YomiHub-Project/YomiHub-Extension-Repo/main/repo/icons/sayhentai.png","typeSource":"single","itemType":0,"isNsfw":true,"version":"0.7.12","dateFormat":"","dateFormatLocale":"","pkgPath":"repo/yomihub/sayhentai.js"}];
// ---- YomiHub shared helpers (prepended to every bundled extension) ----
const YH_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
function yhPref(key, def) {
  try {
    const v = new SharedPreferences().get(key);
    return (v === undefined || v === null || v === "") ? def : v;
  } catch (e) { return def; }
}
// Every bundled extension exposes its domain in its own settings ("Tên miền").
function yhBase(ext) {
  let d = yhPref("yh_domain", ext.source.baseUrl);
  d = ("" + d).trim();
  if (!/^https?:\/\//i.test(d)) d = "https://" + d;
  return d.replace(/\/+$/, "");
}
function yhAbs(base, u) {
  if (!u) return "";
  u = ("" + u).trim();
  if (u.startsWith("//")) return "https:" + u;
  if (/^https?:\/\//i.test(u)) return u;
  return base.replace(/\/+$/, "") + (u.startsWith("/") ? "" : "/") + u;
}
function yhText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function yhDomainPref(def, extra) {
  return {
    key: "yh_domain",
    editTextPreference: {
      title: "Tên miền",
      summary: "Đổi khi trang web chuyển sang địa chỉ mới" + (extra ? " – " + extra : ""),
      value: def,
      dialogTitle: "Tên miền",
      dialogMessage: "Ví dụ: " + def,
      text: def,
    },
  };
}
function yhSelect(key, label, opts) {
  return {
    type_name: "SelectFilter", type: key, name: label, state: 0,
    values: opts.map((o) => ({ type_name: "SelectOption", name: o[0], value: o[1] })),
  };
}
function yhGroup(key, label, opts, checkedValues) {
  checkedValues = checkedValues || [];
  return {
    type_name: "GroupFilter", type: key, name: label,
    state: opts.map((o) => ({ type_name: "CheckBox", type: key, name: o[0], value: o[1], state: checkedValues.includes(o[1]) })),
  };
}
function yhHeader(label) { return { type_name: "HeaderFilter", name: label }; }
function yhText_(key, label) { return { type_name: "TextFilter", type: key, name: label, state: "" }; }
// Reads the value of a filter by its key from the list the app passes to search().
function yhF(filters, key) {
  if (!filters) return null;
  for (const f of filters) {
    if (f.type !== key) continue;
    if (f.type_name === "SelectFilter") return f.values[f.state] ? f.values[f.state].value : "";
    if (f.type_name === "TextFilter") return f.state || "";
    if (f.type_name === "GroupFilter") return f.state.filter((c) => c.state === true).map((c) => c.value);
  }
  return null;
}
function yhStatus(t) {
  try {
    if (t === null || t === undefined) return 5;
    if (typeof t === "number") {
      if (t >= 0 && t <= 5) return Math.floor(t);
      t = String(t);
    } else if (typeof t === "object") {
      t = String(t.name || t.status || t.title || t.label || "");
    } else {
      t = String(t);
    }
    t = (t || "").toLowerCase();
    if (/hoàn|complete|full|finished|đã kết thúc/.test(t)) return 1;
    if (/tạm ngưng|hiatus|drop/.test(t)) return 2;
    if (/đang|ongoing|airing|updating|cập nhật/.test(t)) return 0;
    return 5;
  } catch (e) {
    return 5;
  }
}
// 0.2.0: tiny per-extension cookie jar (sites whose AJAX API needs the
// session cookies of the page that issued the token).
function yhJarGet(key) {
  try { return new SharedPreferences().getString(key, "") || ""; } catch (e) { return ""; }
}
function yhJarMerge(key, res, base) {
  let raw = (res && res.headers && (res.headers["set-cookie"] || res.headers["Set-Cookie"])) || "";
  if (Array.isArray(raw)) raw = raw.join(", ");
  const jar = {};
  for (const part of (base !== undefined ? base : yhJarGet(key)).split(";")) {
    const i = part.indexOf("=");
    if (i > 0) jar[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  const re = /(?:^|,\s*)([A-Za-z0-9_\-]+)=([^;,]*)/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    if (/^(expires|path|domain|max-age|samesite|secure|httponly)$/i.test(m[1])) continue;
    jar[m[1]] = m[2];
  }
  const out = Object.keys(jar).map((k) => k + "=" + jar[k]).join("; ");
  try { new SharedPreferences().setString(key, out); } catch (e) {}
  return out;
}
// Unescape a JSON-ish string fragment taken out of HTML ("\/", "\u00a0").
function yhJsonStr(s) {
  try { return JSON.parse('"' + s + '"'); } catch (e) { return (s || "").replace(/\\\//g, "/"); }
}
// ---- YomiHub 0.3.6 helpers ----
// Next.js App Router pages carry their data as "flight" chunks:
// self.__next_f.push([1,"…"]). Returns them joined as one plain string.
function yhFlight(html) {
  let out = "";
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let m;
  while ((m = re.exec(html || "")) !== null) {
    try { out += JSON.parse('"' + m[1] + '"'); } catch (e) {}
  }
  return out;
}
// Parses the JSON object/array that follows `"key":` in [text] (first match
// whose value parses, optionally the first one accepted by [accept]).
function yhJsonAt(text, key, accept) {
  const k = '"' + key + '":';
  let i = (text || "").indexOf(k);
  while (i >= 0) {
    const j = i + k.length;
    const open = text[j];
    if (open === "{" || open === "[") {
      let depth = 0, inStr = false, esc = false;
      for (let p = j; p < text.length; p++) {
        const c = text[p];
        if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
        if (c === '"') inStr = true;
        else if (c === "{" || c === "[") depth++;
        else if (c === "}" || c === "]") {
          depth--;
          if (depth === 0) {
            try { const v = JSON.parse(text.slice(j, p + 1)); if (!accept || accept(v)) return v; } catch (e) {}
            break;
          }
        }
      }
    }
    i = text.indexOf(k, i + 1);
  }
  return null;
}
// Episode number of a label ("Tập 01", "tap-1", "01", "Full" → 0).
function yhEpNo(s) {
  s = ("" + (s || "")).toLowerCase();
  if (/full|trọn bộ|tron-bo/.test(s)) return 0;
  const m = s.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : -1;
}
// KKPhim / OPhim (phimapi.com, ophim1.com): the catalogue most Vietnamese
// film sites are built on. Used as a direct-HLS source next to the site's
// own player. Returns [{server, items:[{name, slug, m3u8, embed}]}] or [].
async function yhKK(client, slug) {
  if (!slug) return [];
  for (const api of ["https://phimapi.com/phim/", "https://ophim1.com/phim/"]) {
    try {
      const r = await client.get(api + slug, { "User-Agent": YH_UA, "Accept": "application/json" });
      const b = (r.body || "").trim();
      if (!b.startsWith("{")) continue;
      const d = JSON.parse(b);
      const eps = d.episodes || (d.data && d.data.item && d.data.item.episodes) || [];
      if (!eps.length) continue;
      return eps.map((g) => ({
        server: g.server_name || "Server",
        items: (g.server_data || []).map((e) => ({ name: e.name || "", slug: e.slug || "", m3u8: e.link_m3u8 || "", embed: e.link_embed || "" })),
      }));
    } catch (e) {}
  }
  return [];
}
// Direct HLS videos for episode [epLabel] of KKPhim film [slug].
async function yhKKVideos(client, slug, epLabel, referer) {
  const out = [];
  const want = yhEpNo(epLabel);
  for (const g of await yhKK(client, slug)) {
    let it = g.items.find((e) => yhEpNo(e.name) === want || yhEpNo(e.slug) === want);
    if (!it && g.items.length === 1) it = g.items[0];
    if (it && it.m3u8) out.push({ url: it.m3u8, originalUrl: it.m3u8, quality: "KKPhim · " + g.server, headers: { "User-Agent": YH_UA, "Referer": referer || "https://phimapi.com/" } });
  }
  return out;
}
// The m3u8 inside "https://player.phimapi.com/player/?url=…"-style links.
function yhInnerM3u8(u) {
  const m = ("" + (u || "")).match(/[?&](?:url|link|src|file)=([^&]+\.m3u8[^&]*)/i);
  if (!m) return "";
  try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
}
// 0.1.7.1: the WebView button opens baseUrl + the saved address, so YomiHub gets the real page with the source's own
// address after "#yh="; yhOwn() reads that address back. Other apps keep the old address.
function yhPage(page, own) {
  const yomi = typeof createHlsProxyUrl !== "function" && typeof evaluateJavascriptViaWebview === "function";
  return yomi && own !== page ? page.replace(/#.*$/, "") + "#yh=" + encodeURIComponent(own) : own;
}
function yhOwn(url) {
  const m = /#yh=([^#]+)/.exec("" + (url || ""));
  if (!m) return url;
  try { return decodeURIComponent(m[1]); } catch (e) { return url; }
}
// ---- end helpers ----

// SayHentai (18+) – truyện hentai, manhwa 18+ Vietsub. Bundled with YomiHub.
// 0.3.6: rewritten for the current site (Madara-like layout behind
// Cloudflare – solve it once in the extension's WebView). Addresses from the
// "Website Extension" sheet: sayhentai.cx, sayhentais.com, sayhentaii.art.
const SH_MIRRORS = ["https://sayhentai.cx", "https://sayhentaii.art", "https://sayhentais.com"];
const SH_GENRES = [
  ["Tất cả", ""], ["Manhwa", "manhwa"], ["Manga", "manga"], ["Adult", "adult"], ["NTR", "ntr"], ["Harem", "harem"], ["Romance", "romance"],
  ["Fantasy", "fantasy"], ["Học đường", "school-life"], ["Drama", "drama"], ["Milf", "milf"], ["Ngực lớn", "nguc-lon"],
];

class DefaultExtension extends MProvider {
  constructor() { super(); this.client = new Client(); }
  get supportsLatest() { return true; }
  base() { return yhBase(this); }
  getHeaders(url) { return { "User-Agent": YH_UA, "Referer": this.base() + "/" }; }
  async get(path) {
    const first = this.base();
    let err = null;
    for (const h of [first].concat(SH_MIRRORS.filter((m) => m !== first))) {
      try {
        const r = await this.client.get(h + path, this.getHeaders(h + path));
        if (r.statusCode < 400 && r.body) return r.body;
        err = new Error("HTTP " + r.statusCode);
        if (r.statusCode === 403 || r.statusCode === 503) break; // Cloudflare: solve in WebView
      } catch (e) { err = e; }
    }
    throw new Error("SayHentai: không tải được trang (" + (err && err.message || err) + "). Nếu là Cloudflare, mở WebView của tiện ích để xác minh.");
  }
  pathOf(u) { return ("" + u).replace(/^https?:\/\/[^/]+/, ""); }
  parse(html) {
    const doc = new Document(html);
    const list = [];
    const seen = {};
    for (const it of doc.select(".page-item-detail, .item")) {
      const a = it.selectFirst(".item-thumb a, .img-item a, h3 a, a[href$='.html']");
      if (!a) continue;
      const href = this.pathOf(a.getHref);
      if (!/\.html$/.test(href) || seen[href]) continue;
      seen[href] = 1;
      const img = it.selectFirst("img");
      const ch = it.selectFirst(".chapter a, .chapter-item a");
      const name = yhText(a.attr("title") || (img ? img.attr("alt") : "") || a.text);
      if (!name) continue;
      list.push({ name: name + (ch ? " (" + yhText(ch.text) + ")" : ""), link: href, imageUrl: img ? (img.attr("data-src") || img.attr("src")) : "" });
    }
    return { list, hasNextPage: /[?&](?:amp;)?page=\d+/.test(html) && list.length >= 10 };
  }
  async getPopular(page) { return this.parse(await this.get(`/genre/manhwa?page=${page}`)); }
  async getLatestUpdates(page) { return this.parse(await this.get(`/?page=${page}`)); }
  async search(query, page, filters) {
    query = (query || "").trim();
    if (query) return this.parse(await this.get(`/search?s=${encodeURIComponent(query)}&page=${page}`));
    const g = yhF(filters, "genre");
    return this.parse(await this.get(g ? `/genre/${g}?page=${page}` : `/?page=${page}`));
  }
  async getDetail(url) {
    const path = this.pathOf(url);
    const html = await this.get(path);
    const doc = new Document(html);
    const h1 = doc.selectFirst("h1");
    const img = doc.selectFirst(".summary_image img");
    const desc = doc.selectFirst(".summary__content");
    let author = "", status = 5;
    const genre = [];
    for (const it of doc.select(".post-content_item")) {
      const t = yhText(it.text);
      if (/^Tác giả/.test(t)) author = t.replace(/^Tác giả\s*/, "");
      if (/Trạng thái|Tình trạng/.test(t)) status = yhStatus(t);
      if (/^Thể Loại/i.test(t)) it.select("a").forEach((a) => genre.push(yhText(a.text)));
    }
    const chapters = [];
    const seen = {};
    const add = (d) => {
      for (const li of d.select("li.wp-manga-chapter")) {
        const a = li.selectFirst("a");
        if (!a) continue;
        const href = this.pathOf(a.getHref);
        if (seen[href]) continue;
        seen[href] = 1;
        chapters.push({ name: yhText(a.text), url: href, dateUpload: "" });
      }
    };
    add(doc);
    const more = (html.match(/data-ajax-url="([^"]+)"/) || [])[1];
    if (more) {
      try {
        const r = await this.client.get(more, Object.assign({ "X-Requested-With": "XMLHttpRequest" }, this.getHeaders()));
        if (r.statusCode < 400) add(new Document("<ul>" + (r.body || "") + "</ul>"));
      } catch (e) {}
    }
    if (/Đang cập nhật|đang cập nhật/.test(desc ? desc.text : "")) status = 0;
    return {
      name: h1 ? yhText(h1.text) : "",
      imageUrl: img ? (img.attr("data-src") || img.attr("src")) : "",
      description: yhText(desc ? desc.text : ""),
      author,
      genre,
      status,
      chapters,
    };
  }
  async getPageList(url) {
    const html = await this.get(this.pathOf(url));
    const doc = new Document(html);
    const pages = [];
    for (const img of doc.select("img.chapter-img, .page-break img, .reading-content img")) {
      const src = (img.attr("data-src") || img.attr("src") || "").trim();
      if (src && !/^data:|logo|banner/.test(src) && !pages.includes(src)) pages.push(src);
    }
    if (!pages.length) throw new Error("SayHentai: không tìm thấy ảnh của chương.");
    return pages.map((u) => ({ url: u, headers: { "Referer": this.base() + "/" } }));
  }
  getFilterList() { return [yhHeader("Bộ lọc dùng khi ô tìm kiếm trống"), yhSelect("genre", "Thể loại", SH_GENRES)]; }
  getSourcePreferences() { return [yhDomainPref("https://sayhentai.cx", "phụ: sayhentais.com, sayhentaii.art")]; }
}

