load('config.js');
load('lib_common.js');
load('lib_public.js');
function execute(data) {
  var headers = { 'User-Agent': UserAgent.chrome(), 'Referer': BASE_URL + '/' };
  if (/^yhweb:/.test(data)) return Response.success({ type: 'native', data: data, headers: headers });
  if (/\/api\/hls\//.test(data)) return Response.success({ type: 'native', data: data, host: BASE_URL, mimeType: 'application/x-mpegURL', http2: true, headers: headers });
  return PUB.track(data) || Response.success({ type: 'native', data: data, host: BASE_URL, mimeType: 'application/x-mpegURL', headers: headers });
}
