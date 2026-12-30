var BILI = {
  API: 'https://api.bilibili.tv',
  UA: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  get: function (path, params) {
    var qs = '?s_locale=vi_VN&platform=web';
    if (params) {
      for (var k in params) {
        if (params[k] != null && params[k] !== '') {
          qs += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
        }
      }
    }
    var res = fetch(BILI.API + path + qs, {
      headers: {
        'User-Agent': BILI.UA,
        'Referer': BASE_URL + '/',
        'Origin': BASE_URL
      }
    });
    if (!res.ok) throw new Error('Bilibili API HTTP ' + res.status);
    return res.json();
  },
  id: function (u) {
    var m = /(?:play|detail|video)\/(\d+)/.exec(String(u || ''));
    return m ? m[1] : '';
  },
  epId: function (u) {
    var m = /(?:play|detail)\/\d+\/(\d+)/.exec(String(u || ''));
    if (m) return m[1];
    var m2 = /(?:play|detail|video)\/(\d+)/.exec(String(u || ''));
    return m2 ? m2[1] : '';
  },
  list: function (input, page) {
    var p = parseInt(page, 10) || 1;
    if (input === 'popular') {
      var pj = BILI.get('/intl/gateway/web/v2/search_v2', { keyword: 'anime', pn: p, ps: 20 });
      var pItems = [], seen = {}, modules = (pj && pj.data && pj.data.modules) || [];
      for (var m = 0; m < modules.length; m++) {
        var lst = (modules[m] && modules[m].items) || [];
        for (var k = 0; k < lst.length; k++) {
          var it = lst[k];
          if (!it) continue;
          if (it.seasons && it.seasons.length) {
            for (var s = 0; s < it.seasons.length; s++) {
              var sn = it.seasons[s];
              if (!sn || !sn.season_id) continue;
              var slk = BASE_URL + '/vi/play/' + sn.season_id;
              if (seen[slk]) continue;
              seen[slk] = 1;
              pItems.push({ name: sn.title || it.title || 'Anime', link: slk, cover: sn.cover || it.cover || '', description: (sn.index_show ? sn.index_show + ' · ' : '') + (sn.view || ''), host: BASE_URL });
            }
          } else if (it.season_id) {
            var slk2 = BASE_URL + '/vi/play/' + it.season_id;
            if (seen[slk2]) continue;
            seen[slk2] = 1;
            pItems.push({ name: it.title || 'Anime', link: slk2, cover: it.cover || '', description: (it.index_show ? it.index_show + ' · ' : '') + (it.view || ''), host: BASE_URL });
          } else if (it.aid) {
            var vlk = BASE_URL + '/vi/video/' + it.aid;
            if (seen[vlk]) continue;
            seen[vlk] = 1;
            pItems.push({ name: it.title || 'Video', link: vlk, cover: it.cover || '', description: (it.duration ? it.duration + ' · ' : '') + (it.view || ''), host: BASE_URL });
          }
        }
      }
      return Response.success(pItems, pj && pj.data && pj.data.has_next ? String(p + 1) : '');
    }
    var path = '/intl/gateway/web/v2/home/ogv/trending';
    var j = BILI.get(path);
    var items = [];
    var cards = j && j.data && j.data.cards || [];
    cards.sort(function (a, b) {
      if (a.season_id === '37976') return 1;
      if (b.season_id === '37976') return -1;
      return 0;
    });
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (!c || !c.season_id) continue;
      items.push({
        name: c.title || 'Anime',
        link: BASE_URL + '/vi/play/' + c.season_id,
        cover: c.cover || '',
        description: (c.index_show ? c.index_show + ' · ' : '') + (c.view || ''),
        host: BASE_URL
      });
    }
    return Response.success(items);
  }
};
