var BASE_URL = "https://sitruyencv.net";
try { if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, ""); } catch (e) {}

function stcvApi(path, bodyObj) {
  var u = path.indexOf("http") === 0 ? path : BASE_URL + path;
  var opts = {
    headers: {
      "Accept": "application/json",
      "Referer": BASE_URL + "/stories",
      "Origin": BASE_URL
    }
  };
  if (bodyObj !== undefined) {
    opts.method = "POST";
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(bodyObj);
  }
  var r = C.check(C.get(u, opts), u);
  return r.json();
}

function stcvResolveVersionId(storyId) {
  var j = stcvApi("/api/stories/" + storyId + "/translate-versions");
  var list = (j && j.data) || [];
  if (!list.length) return "";
  for (var i = 0; i < list.length; i++) {
    if (list[i] && list[i].id && list[i].version_type === "Official") {
      return String(list[i].id);
    }
  }
  return list[0] && list[0].id ? String(list[0].id) : "";
}

function stcvStoryId(url) {
  var s = String(url || "");
  var m = /\/story\/(\d+)/.exec(s) || /\/truyen\/(\d+)/.exec(s) || /\/api\/(?:stories|chapters)\/(\d+)/.exec(s) || /\/(\d+)(?:-[^/?#]+)?\/?(?:[?#].*)?$/.exec(s);
  return m ? m[1] : "";
}

function stcvChapInfo(url) {
  var s = String(url || "");
  var m = /\/read\/(\d+)\/(\d+)/.exec(s) || /\/api\/chapters\/(\d+)\/read\/(\d+)/.exec(s);
  if (!m) return null;
  var ms = /[?&]story_id=(\d+)/.exec(s);
  return {
    id: m[1],
    chapNum: m[2],
    storyId: ms ? ms[1] : ""
  };
}

function stcvMapItems(items) {
  var out = [];
  if (!items || !items.length) return out;
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (!it || !it.id || !it.title) continue;
    var slugPart = it.slug ? ("-" + it.slug) : "";
    var authorName = it.author && it.author.name ? it.author.name : "";
    var cover = C.fix(it.cover_image_url || "", BASE_URL);
    out.push({
      name: it.title,
      link: BASE_URL + "/story/" + it.id + slugPart,
      cover: cover,
      description: authorName,
      host: BASE_URL
    });
  }
  return out;
}

function stcvEsc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
