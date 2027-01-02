load('config.js');

function execute(url) {
    if (!url) return Response.error("No url");

    // Normalize to path
    url = url.replace(BASE_URL, '');
    if (!url.startsWith('/')) url = '/' + url;
    url = url.replace(/\/$/, '');

    var response = fetch(BASE_URL + url, { method: 'GET' });
    if (!response || !response.ok) { sleep(800); response = fetch(BASE_URL + url, { method: 'GET' }); }
    if (response && response.ok) {
        var doc = response.html();

        var name = doc.select('h1.entry-title').text();
        if (!name) name = doc.select('title').text();

        var cover = '';
        var firstImg = doc.select('#gallery-1 .gallery-item img').first();
        if (!firstImg) firstImg = doc.select('.entry-content a img').first();
        if (firstImg) cover = firstImg.attr('src') || firstImg.attr('data-src') || firstImg.attr('data-original');

        var description = '';
        var p = doc.select('.entry-content p').first();
        if (p) description = p.text();

        var author = 'Unknown';
        var bq = doc.select('.entry-content blockquote').first();
        var metaText = bq ? String(bq.text() || '') : description;
        var cm = /Cosplayer\s*:\s*([^\r\n]+?)(?:\s+Character\s*:|\s+Appear\s+In\s*:|\s+Photos\s*:|$)/i.exec(metaText);
        if (cm && cm[1]) {
            var ca = cm[1].replace(/\s+/g, ' ').trim();
            if (ca) author = ca;
        }

        return Response.success({
            name: name,
            cover: cover,
            author: author,
            description: description,
            detail: "Title: " + name + "<br>Author: " + author,
            host: BASE_URL
        });
    }
    return Response.error("Failed to load detail");
}
