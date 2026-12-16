load('config.js');
load('lib_common.js');
load('lib_generic.js');

function hqSuggest(q, headers) {
  if (!q) return [];
  try {
    var r = fetch(BASE_URL + '/api/search/suggestion/?query=' + encodeURIComponent(q), { headers: headers });
    if (r && r.status === 200) {
      var txt = (r.text() || '').trim();
      if (txt) {
        var d = JSON.parse(txt);
        return d.suggestionList || d.searchList || [];
      }
    }
  } catch (e) {}
  return [];
}

function execute(key, page) {
  page = page || 1;
  var raw = String(key || '').trim();
  var headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': BASE_URL + '/'
  };
  try {
    var cut = raw.split(/[：:·•\-—|,，。!?！？\s]+/)[0].trim();
    var list = hqSuggest(cut || raw, headers);
    if (!list.length && raw && cut !== raw) list = hqSuggest(raw, headers);
    if (!list.length && (cut || raw).length > 4) list = hqSuggest((cut || raw).slice(0, 4), headers);

    var items = [], seen = {};
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var vd = item.video_data || {};
      var title = vd.series_title || item.name;
      var sid = vd.series_id || item.keyword;
      if (title && sid && !seen[sid]) {
        seen[sid] = 1;
        items.push({
          name: title,
          link: BASE_URL + '/detail?series_id=' + sid,
          cover: vd.series_cover || '',
          description: vd.episode_right_text || (vd.episode_cnt ? '全' + vd.episode_cnt + '集' : ''),
          tag: ''
        });
      }
    }

    // Fallback to filtering SSR catalog pages if ByteDance suggestion API rate-limits (HTTP 444 or empty)
    if (!items.length) {
      var needle = raw.toLowerCase();
      var needleCut = (cut || raw).toLowerCase();
      var pages = ['/', '/rank/hot-drama', '/category'];
      for (var pi = 0; pi < pages.length; pi++) {
        try {
          var doc = C.html(BASE_URL + pages[pi], G.req);
          var els = doc.select(G.item);
          for (var j = 0; j < els.size(); j++) {
            var el = els.get(j);
            var nm = X.pick(el, G.title);
            var lk = C.fix(X.pick(el, G.link));
            if (!nm || !lk || seen[lk]) continue;
            var low = nm.toLowerCase();
            if (!needle || low.indexOf(needle) >= 0 || (needleCut && low.indexOf(needleCut) >= 0)) {
              seen[lk] = 1;
              items.push({
                name: nm,
                link: lk,
                cover: C.fix(X.pick(el, G.cover)),
                description: '',
                tag: ''
              });
            }
          }
        } catch (e2) {}
      }
    }

    return Response.success(items, null);
  } catch (e) {
    return Response.error(String(e));
  }
}
