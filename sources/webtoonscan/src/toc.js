load('config.js');
load('lib_common.js');
load('lib_madara.js');

function collectChapters(doc, out, seen) {
  var added = 0;
  var els = doc.select('li.wp-manga-chapter a');
  for (var i = 0; i < els.size(); i++) {
    var a = els.get(i);
    var href = C.fix(a.attr('href'));
    if (!href || seen[href]) continue;
    var name = String(a.text() || '').replace(/\s+/g, ' ').trim();
    if (!name) name = 'Chapter ' + (out.length + 1);
    seen[href] = 1;
    out.push({ name: name, url: href, host: BASE_URL });
    added++;
  }
  return added;
}

function execute(url) {
  var detailUrl = C.fix(url);
  var res = C.check(C.get(detailUrl, M.req || undefined), detailUrl);
  var html = res.text() || '';
  var doc = Html.parse(html, detailUrl);
  var out = [], seen = {};
  collectChapters(doc, out, seen);

  var btn = doc.select('.chapter-readmore').first();
  if (btn) {
    var mangaId = btn.attr('data-manga-id') || '';
    if (!mangaId) {
      var idInput = doc.select('input.rating-post-id').first();
      if (idInput) mangaId = idInput.attr('value') || '';
    }
    var offset = parseInt(btn.attr('data-offset') || String(out.length || 12), 10) || out.length || 12;
    var total = parseInt(btn.attr('data-total') || '0', 10) || 0;
    if (mangaId) {
      var ajaxUrl = BASE_URL + '/wp-admin/admin-ajax.php';
      for (var round = 0; round < 20; round++) {
        var ar = C.get(ajaxUrl, {
          method: 'POST',
          headers: {
            'Referer': detailUrl,
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: 'action=wp-manga-get-chapters&manga_id=' + C.enc(mangaId) + '&offset=' + offset
        });
        if (!ar || !ar.ok) break;
        var j = null;
        try { j = ar.json(); } catch (e) { break; }
        var frag = j && j.success && j.data && j.data.html;
        if (!frag) break;
        var adoc = Html.parse(frag, detailUrl);
        var got = collectChapters(adoc, out, seen);
        var count = (j.data && parseInt(j.data.count || '0', 10)) || got;
        if (!got || count <= 0) break;
        offset += count;
        if (total && offset >= total) break;
        if (got < 100) break;
      }
    }
  }

  if (out.length) {
    out.reverse();
    return Response.success(out);
  }
  return M.toc(url);
}
