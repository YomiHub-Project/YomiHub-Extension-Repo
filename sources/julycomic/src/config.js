var BASE_URL = "https://julycomics.site";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}
var API_URL = BASE_URL.indexOf("julycomics.com") >= 0 ? "https://be.julycomics.com/api/v1" : "https://be.julycomics.site/api/v1";
var IMG_BASE = "https://img.julycomics.com";

function jcFetch(path) {
  var u = path.indexOf("http") === 0 ? path : (API_URL + path);
  var r = fetch(u, {
    headers: {
      "Origin": BASE_URL,
      "Referer": BASE_URL + "/",
      "Accept": "application/json"
    }
  });
  if (!r || !r.ok) throw new Error("HTTP " + (r ? r.status : 0) + " " + u);
  return r.json();
}

function jcCover(path) {
  if (!path) return "";
  var s = String(path).trim();
  if (!s) return "";
  if (s.indexOf("http") === 0) return s;
  return IMG_BASE + "/" + s.replace(/^\/+/, "");
}

function jcItem(s) {
  return {
    name: s.title || s.slug || "",
    link: BASE_URL + "/story/" + s.slug,
    cover: jcCover(s.cover_path),
    description: s.title_alt || "",
    host: BASE_URL
  };
}

function jcSlug(u) {
  var m = /\/story\/([^/?#]+)/i.exec(String(u || ""));
  if (m) return m[1];
  var clean = String(u || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
  return clean.split("/").pop() || "";
}
