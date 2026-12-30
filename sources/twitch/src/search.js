load('config.js');
load('tw.js');
function execute(key, page) {
  key = String(key || '').split(' — ')[0].trim();
  if (!key) return TW.list('live', page);
  var lg = /twitch\.tv\//.test(key) ? (TW.vod(key) ? '' : TW.login(key)) : '';
  if (TW.vod(key)) return Response.success([{ name: 'Twitch VOD ' + TW.vod(key), link: BASE_URL + '/videos/' + TW.vod(key), cover: '', description: '', host: BASE_URL }], '');
  if (lg) key = lg;
  // 0.1.5: searchFor đòi kiểm tra chống bot ("failed integrity check"); searchUsers và searchStreams trả lời công khai.
  var first = !page || page === '1', user = '{login displayName description profileImageURL(width:300) stream{title viewersCount game{displayName} previewImageURL(width:640,height:360)}}';
  var d = TW.q('query{searchUsers(userQuery:' + TW.s(key) + ',first:20' + TW.after(page) + '){edges{cursor node' + user + '}pageInfo{hasNextPage}}'
    + (first ? ' searchStreams(userQuery:' + TW.s(key) + ',first:20){edges{node{broadcaster' + user + '}}}' : '') + '}');
  var items = [], seen = {}, last = '';
  function add(u) {
    if (!u || !u.login || seen[u.login]) return;
    seen[u.login] = 1;
    var s = u.stream;
    items.push({ name: u.displayName + (s ? ' — ' + (s.title || 'Trực tiếp') : ''), link: BASE_URL + '/' + u.login, cover: (s && s.previewImageURL) || u.profileImageURL || '', description: s ? '🔴 ' + (s.viewersCount || 0) + ' người xem' + (s.game ? ' · ' + s.game.displayName : '') : 'Ngoại tuyến · ' + String(u.description || '').slice(0, 80), host: BASE_URL });
  }
  var users = d.searchUsers || {};
  (users.edges || []).forEach(function (e) { add(e.node); last = e.cursor || last; });
  ((d.searchStreams || {}).edges || []).forEach(function (e) { add(e.node && e.node.broadcaster); });
  return Response.success(items, users.pageInfo && users.pageInfo.hasNextPage && last ? last : '');
}
