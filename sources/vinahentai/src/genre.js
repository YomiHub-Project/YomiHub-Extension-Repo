load('config.js');
load('lib_common.js');
load('lib_generic.js');

function execute() {
  var r = C.check(C.get(BASE_URL + '/genres', G.req), BASE_URL + '/genres');
  var html = r.text() || '';
  var m = /\/assets\/genre-search-[A-Za-z0-9_-]+\.js/.exec(html);
  var out = [];
  var seen = {};
  if (m && m[0]) {
    var jr = C.get(BASE_URL + m[0], { headers: { 'Referer': BASE_URL + '/genres' } });
    var js = jr ? (jr.text() || '') : '';
    var gm = /(?:const|let|var)\s+g\s*=\s*\{([\s\S]*?)\}\s*(?:,|;)/.exec(js);
    if (gm && gm[1]) {
      var re = /(?:"([a-z0-9-]+)"|'([a-z0-9-]+)'|([a-z0-9-]+))\s*:\s*"([^"]+)"/gi, em;
      while ((em = re.exec(gm[1]))) {
        var slug = em[1] || em[2] || em[3];
        var title = em[4];
        if (!slug || !title || seen[slug]) continue;
        seen[slug] = 1;
        out.push({ title: title, input: BASE_URL + '/genres/' + slug, script: 'search.js' });
      }
    }
  }
  return Response.success(out);
}
