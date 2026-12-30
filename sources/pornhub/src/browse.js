load('config.js');
load('lib_common.js');
load('lib_generic.js');
// 0.1.6: trang Shorts để danh sách trong biến JSON_SHORTIES của trang, không còn ô HTML.
function phShorts(page) {
  var html = C.get(X.url(G.tabs[Object.keys(G.tabs)[0]], page), G.req).text(), out = [], seen = {}, m;
  var re = /"vkey":"([a-z0-9]+)","videoTitle":("(?:[^"\\]|\\.)*")([\s\S]*?)"imageUrl":("(?:[^"\\]|\\.)*")/g;
  while ((m = re.exec(html))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push({ name: JSON.parse(m[2]), link: BASE_URL + '/view_video.php?viewkey=' + m[1], cover: JSON.parse(m[4]), host: BASE_URL });
  }
  return Response.success(out, C.next(out.length > 0, page));
}
function execute(input, page) { return /^Shorts|^\/shorties/.test(input) ? phShorts(page) : X.browse(input, page); }
