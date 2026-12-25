load('config.js');
load('lib_common.js');
load('lib_generic.js');

var KAKUYOMU_GENRES = {
  LOVE_STORY: { title: '恋愛', path: '/genres/love_story/recent_works' },
  DRAMA: { title: '現代ドラマ', path: '/genres/drama/recent_works' },
  ROMANCE: { title: 'ラブコメ', path: '/genres/romance/recent_works' },
  ACTION: { title: '現代ファンタジー', path: '/genres/action/recent_works' },
  FANTASY: { title: '異世界ファンタジー', path: '/genres/fantasy/recent_works' },
  SF: { title: 'SF', path: '/genres/sf/recent_works' },
  HORROR: { title: 'ホラー', path: '/genres/horror/recent_works' },
  MYSTERY: { title: 'ミステリー', path: '/genres/mystery/recent_works' },
  CRITICISM: { title: 'エッセイ・ノンフィクション', path: '/genres/criticism/recent_works' },
  HISTORY: { title: '歴史・時代・伝奇', path: '/genres/history/recent_works' },
  OTHERS: { title: '創作論・評論', path: '/genres/others/recent_works' }
};

function execute(url) {
  var r = C.check(C.get(url, G.req), url);
  var html = r.text() || '';
  var doc = Html.parse(html, url);
  var name = X.pick(doc, G.d_title || 'h1 || meta[property=og:title]@content');
  var cover = C.fix(X.pick(doc, G.d_cover || 'meta[property=og:image]@content'));
  var desc = X.pick(doc, G.d_desc || 'meta[name=description]@content');
  var author = '';
  var genres = [];
  var status = '';

  var ndm = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (ndm) {
    try {
      var data = JSON.parse(ndm[1]);
      var ap = (data && data.props && data.props.pageProps && data.props.pageProps.__APOLLO_STATE__) || {};
      var wm = /\/works\/(\d+)/.exec(url);
      var workKey = (wm && ap['Work:' + wm[1]]) ? ('Work:' + wm[1]) : null;
      if (!workKey) {
        for (var k in ap) {
          if (k.indexOf('Work:') === 0) { workKey = k; break; }
        }
      }
      if (workKey) {
        var w = ap[workKey];
        if (w.title) name = String(w.title).trim();
        if (w.catchphrase && (!desc || desc.length < w.catchphrase.length)) desc = String(w.catchphrase).trim();
        if (w.alternateAuthorName) author = String(w.alternateAuthorName).trim();
        else if (w.author && w.author.__ref && ap[w.author.__ref]) {
          var au = ap[w.author.__ref];
          author = String(au.activityName || au.name || '').trim();
        }
        if (w.serialStatus) status = String(w.serialStatus);
        if (w.genre && KAKUYOMU_GENRES[w.genre]) {
          var gi = KAKUYOMU_GENRES[w.genre];
          genres.push({ title: gi.title, input: BASE_URL + gi.path, script: 'search.js' });
        }
      }
    } catch (e) {}
  }

  return Response.success({
    name: name,
    cover: cover,
    author: author,
    description: desc,
    detail: status ? ('Status: ' + status) : '',
    ongoing: status ? (status.toUpperCase() === 'RUNNING') : true,
    genres: genres,
    host: BASE_URL
  });
}
