load('config.js');
load('lib_common.js');

function stcvNorm(s) {
  var t = String(s || '').toLowerCase();
  try {
    if (typeof t.normalize === 'function') {
      t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
  } catch (e) {}
  return t.replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
}

function execute(key, page) {
  var q = String(key || "").trim();
  if (!q) return Response.success([], null);
  var p = C.page(page);
  var j = stcvApi("/api/stories/search?page=" + p + "&limit=20", { keyword: q });
  var data = (j && j.data) || {};
  var items = stcvMapItems(data.items || []);
  var meta = data.metadata || null;
  var hasNext = meta && meta.current_page && meta.total_pages && meta.current_page < meta.total_pages;

  if (!items.length && p === 1) {
    var nq = stcvNorm(q);
    var tokens = nq ? nq.split(/\s+/).filter(function (w) { return w.length >= 2; }) : [];
    if (nq && /^[\x00-\x7F]+$/.test(q)) {
      var seen = {};
      for (var pg = 1; pg <= 8; pg++) {
        try {
          var listJ = stcvApi("/api/stories/?page=" + pg + "&limit=50");
          var listItems = stcvMapItems((listJ && listJ.data && listJ.data.items) || []);
          if (!listItems.length) break;
          for (var i = 0; i < listItems.length; i++) {
            var it = listItems[i];
            if (!it || !it.link || seen[it.link]) continue;
            var hay = stcvNorm(it.name);
            var hit = hay.indexOf(nq) >= 0;
            if (!hit && tokens.length) {
              hit = true;
              for (var ti = 0; ti < tokens.length; ti++) {
                if (hay.indexOf(tokens[ti]) < 0) { hit = false; break; }
              }
            }
            if (hit) { seen[it.link] = 1; items.push(it); }
          }
          if (items.length >= 20) break;
        } catch (e) { break; }
      }
      return Response.success(items, null);
    }
  }

  return Response.success(items, hasNext ? String(p + 1) : null);
}
