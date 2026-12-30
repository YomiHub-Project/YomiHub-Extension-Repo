load('config.js');
load('lib_common.js');
load('lib_generic.js');
load('lib_public.js');
function mpAttr(el, k) { return String(el.attr(k) || '').replace(/&amp;/g, '&').trim(); }
function mpNative(u) {
  return Response.success({ type: 'native', data: u, mimeType: 'application/x-mpegURL', headers: { 'User-Agent': UserAgent.chrome(), 'Referer': BASE_URL + '/' } });
}
function execute(data) {
  if (!data) return Response.error('Link trống');
  var pub = PUB.track(data);
  if (pub) return pub;
  if (!/\/xem-phim\//.test(data)) return X.track(data);
  var el = C.html(data, G.req).select('#mp-player-wrapper').first();
  if (!el) return Response.error('Không tìm thấy trình phát của tập này');
  var embed = mpAttr(el, 'data-embed-url'), m = /[?&]url=(https?:[^&]+\.m3u8[^&]*)/i.exec(embed);
  if (m) return mpNative(/%3a/i.test(m[1]) ? decodeURIComponent(m[1]) : m[1]);
  if (/\.m3u8/i.test(embed)) return mpNative(embed);
  var own = mpAttr(el, 'data-url') || mpAttr(el, 'data-relay-url');
  if (/\.m3u8/i.test(own)) return mpNative(C.fix(own));
  return embed ? X.track(embed) : Response.error('Tập này chưa có luồng phát');
}
