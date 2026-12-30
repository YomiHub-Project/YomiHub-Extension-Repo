load('config.js');
load('lib_common.js');
load('lib_generic.js');
function execute(url) {
  var rawUrl = String(url || '').trim();
  if (!rawUrl) return Response.error('Không có URL tập phim');
  try {
    var doc = C.html(rawUrl, { headers: { 'Referer': BASE_URL + '/' } });
    var ifr = doc.select('iframe#search_iframe, iframe[data-primary-player-url]').first();
    var out = [];
    if (ifr) {
      var primaryUrl = ifr.attr('data-primary-player-url') || ifr.attr('src') || '';
      var altUrl = ifr.attr('data-alternate-player-url') || '';
      if (primaryUrl) out.push({ title: 'Server 1', data: C.fix(primaryUrl) });
      if (altUrl) out.push({ title: 'Server 2 (Alt)', data: C.fix(altUrl) });
    }
    if (out.length) return Response.success(out);
  } catch (e) {}
  return X.servers(rawUrl);
}
