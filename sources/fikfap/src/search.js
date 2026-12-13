load('config.js');
load('lib_common.js');

function ffFetchPosts(endpoint) {
  var res = C.get(endpoint, { headers: API_HEADERS });
  if (!res || !res.ok) return [];
  try {
    var json = JSON.parse(res.text());
    return Array.isArray(json) ? json : (json.posts || json.data || []);
  } catch (e) {
    return [];
  }
}

function ffSearchUser(q) {
  var res = C.get(API_BASE + '/search/users?q=' + encodeURIComponent(q), { headers: API_HEADERS });
  if (!res || !res.ok) return [];
  try {
    var json = JSON.parse(res.text());
    var users = json && json.users;
    if (users && users.length && users[0] && users[0].userId) {
      return ffFetchPosts(API_BASE + '/posts?userId=' + encodeURIComponent(users[0].userId) + '&amount=12');
    }
  } catch (e) {}
  return [];
}

function execute(key, page) {
  var rawKey = String(key || '').trim();
  if (!rawKey) return Response.success([]);
  var cleanKey = rawKey.replace(/^[@#]/, '').trim();
  var list = [];

  if (rawKey.charAt(0) === '@') {
    list = ffSearchUser(cleanKey);
    if (!list.length) list = ffFetchPosts(API_BASE + '/search/posts?q=' + encodeURIComponent(cleanKey));
  } else if (rawKey.charAt(0) === '#') {
    list = ffFetchPosts(API_BASE + '/hashtags/label/' + encodeURIComponent(cleanKey) + '/posts?amount=12');
    if (!list.length) list = ffFetchPosts(API_BASE + '/search/posts?q=' + encodeURIComponent(cleanKey));
  } else {
    list = ffFetchPosts(API_BASE + '/search/posts?q=' + encodeURIComponent(cleanKey));
    if (!list.length) list = ffSearchUser(cleanKey);
  }

  var items = [];
  for (var i = 0; i < list.length; i++) {
    var item = list[i];
    if (!item) continue;
    var id = item.postId || item.id || item._id;
    if (!id) continue;
    items.push({
      name: ffPickName(item, id),
      link: BASE_URL + '/post/' + id,
      cover: ffPickCover(item),
      description: item.description || (item.author && item.author.username ? '@' + item.author.username : '') || '',
      host: BASE_URL
    });
  }
  return Response.success(items);
}
